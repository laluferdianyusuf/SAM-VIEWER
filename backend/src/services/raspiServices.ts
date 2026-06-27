import RaspiRepositories from "../repositories/raspiRepositories";
import DeviceRepositories from "../repositories/deviceRepositories";
import DataRepositories from "../repositories/dataRepositories";
import CameraRepositories from "../repositories/cameraRepositories";
import fs from "fs";
import path from "path";
import axios from "axios";
import { pipeline } from "stream/promises";
import { uploadToGCS } from "../utils/gcs";
import LogsServices from "./logServices";
import { isAllowedVideoUrl, sanitizeJsonFilename } from "../utils/security";
import {
  applySpeedCalibration,
  getDeviceCalibration,
} from "../utils/speedCalibration";
import type { ServiceResponse } from "../types/api";

const LOCAL_SAVE_PATH = path.join(__dirname, "..", "..", "videos");

if (!fs.existsSync(LOCAL_SAVE_PATH)) {
  fs.mkdirSync(LOCAL_SAVE_PATH, { recursive: true });
}

interface CollectedItem {
  videoUrl?: string;
  speed: number;
  timestamp: Date;
}

class RaspiServices {
  static async saveCollectedItems({
    items,
    device,
    samId,
    speedLimit,
  }: {
    items: CollectedItem[];
    device: any;
    samId: string;
    speedLimit: number;
  }): Promise<any[]> {
    const samFolder = path.join(
      LOCAL_SAVE_PATH,
      device.deviceRootFolder,
      samId
    );

    if (!fs.existsSync(samFolder)) {
      fs.mkdirSync(samFolder, { recursive: true });
    }

    const videoUrls = items.map((item) => item.videoUrl).filter(Boolean) as string[];
    const existingVideos = await DataRepositories.findVideosByUrls(videoUrls);
    const existingSet = new Set(existingVideos.map((row: any) => row.video));

    const dataCollected: any[] = [];

    for (const item of items) {
      const calibration = getDeviceCalibration(device);
      const rawSpeed = Number(item.speed);
      const calibratedSpeed = applySpeedCalibration(rawSpeed, calibration);
      const categories =
        calibratedSpeed >= speedLimit ? "over speed" : "normal";

      if (item.videoUrl && existingSet.has(item.videoUrl)) {
        continue;
      }

      let gcsUrl = "tidak ada url";
      let localPath = "tidak ada file";

      if (item.videoUrl && isAllowedVideoUrl(item.videoUrl, device)) {
        try {
          const fileName = `${Date.now()}_${path.basename(new URL(item.videoUrl).pathname)}`;
          const fullLocalPath = path.join(samFolder, fileName);

          const res = await axios({
            method: "get",
            url: item.videoUrl,
            responseType: "stream",
            timeout: 60000,
            maxRedirects: 3,
          });
          await pipeline(res.data, fs.createWriteStream(fullLocalPath));
          localPath = `/videos/${device.deviceRootFolder}/${samId}/${fileName}`;

          const gcsPath = `${samId}/${fileName}`;
          gcsUrl = await uploadToGCS(fullLocalPath, gcsPath);
        } catch (error) {
          console.error(
            `Download/upload failed for ${item.videoUrl}:`,
            (error as Error).message
          );
          gcsUrl = "tidak ada url";
          localPath = "tidak ada file";
        }
      }

      const saveData = await DataRepositories.createVideo({
        deviceId: device.deviceId,
        samId,
        speed: calibratedSpeed,
        speedRaw: rawSpeed,
        video: gcsUrl,
        localVideo: localPath,
        category: categories,
        createdAt: item.timestamp,
      });

      dataCollected.push(saveData);
    }

    return dataCollected;
  }

  static async connectToRaspi({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<any>> {
    const device = await DeviceRepositories.existingDevice({ samId });

    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    try {
      const raspiStatus = await RaspiRepositories.checkConnection({
        ip: device.deviceIP,
      });

      const cameraStatus = await CameraRepositories.checkConnection({
        ip: device.cameraIP,
      });

      const isConnected = raspiStatus?.status === "connected";

      await LogsServices.createLog({
        activity: `Device ${
          isConnected ? "Connection successful" : "Connection failed"
        }`,
      });
      return {
        status: isConnected,
        status_code: 200,
        message: isConnected ? "Connection successful" : "Connection failed",
        data: {
          raspi: raspiStatus,
          camera: cameraStatus,
        },
      };
    } catch (error) {
      await LogsServices.createLog({
        activity: `Device error ${(error as Error).message}`,
      });
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }

  static async collectData({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<any>> {
    const device = await DeviceRepositories.existingDevice({ samId });
    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    const connection = await this.connectToRaspi({ samId });
    if (!connection.status) {
      return {
        status: false,
        status_code: 503,
        message: "Device not connected. Please connect first.",
        data: null,
      };
    }

    try {
      const configResult = await RaspiRepositories.getConfig({
        ip: device.deviceIP,
      });
      const speedLimit = Number(configResult?.speed_limit);

      const result = await RaspiRepositories.collectData({
        ip: device.deviceIP,
      });

      const dataCollected = await this.saveCollectedItems({
        items: result,
        device,
        samId,
        speedLimit,
      });

      await LogsServices.createLog({
        activity: `Collected ${dataCollected.length} logs and videos from device ${samId}`,
      });

      return {
        status: true,
        status_code: 200,
        message: "All logs saved to database, video or not",
        data: dataCollected,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }

  static async configureRaspi({
    samId,
    config,
  }: {
    samId: string;
    config: { speed_limit?: number; record?: any };
  }): Promise<ServiceResponse<any>> {
    const device = await DeviceRepositories.existingDevice({ samId });

    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    const connection = await this.connectToRaspi({ samId });
    if (!connection.status) {
      return {
        status: false,
        status_code: 503,
        message: "Device not connected. Please connect first.",
        data: null,
      };
    }

    try {
      const configResult = await RaspiRepositories.getConfig({
        ip: device.deviceIP,
      });
      const speedLimit = Number(configResult?.speed_limit);
      const result = await RaspiRepositories.configureDevice({
        ip: device.deviceIP,
        config: {
          speed_limit: config.speed_limit,
          record: config.record || configResult?.record,
        },
      });
      await LogsServices.createLog({
        activity: `Configure speed threshold ${samId} from ${speedLimit} to ${config}`,
      });
      return {
        status: true,
        status_code: 200,
        message: "Configuration updated",
        data: result,
      };
    } catch (error) {
      console.log(error);

      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }

  static async getConfig({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<any>> {
    const device = await DeviceRepositories.existingDevice({ samId });

    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    const connection = await this.connectToRaspi({ samId });
    if (!connection.status) {
      return {
        status: false,
        status_code: 503,
        message: "Device not connected. Please connect first.",
        data: null,
      };
    }
    try {
      const getConfig = await RaspiRepositories.getConfig({
        ip: device.deviceIP,
      });

      return {
        status: true,
        status_code: 200,
        message: "Config retrieved successfully",
        data: getConfig,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }

  static async getAllFileJson({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<any>> {
    const device = await DeviceRepositories.existingDevice({ samId });

    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    const connection = await this.connectToRaspi({ samId });
    if (!connection.status) {
      return {
        status: false,
        status_code: 503,
        message: "Device not connected. Please connect first.",
        data: null,
      };
    }
    try {
      const getConfig = await RaspiRepositories.getJsonFile({
        ip: device.deviceIP,
      });

      return {
        status: true,
        status_code: 200,
        message: "Json retrieved successfully",
        data: getConfig,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }

  static async getFileJson({
    samId,
    filename,
  }: {
    samId: string;
    filename: string;
  }): Promise<ServiceResponse<any>> {
    const safeFilename = sanitizeJsonFilename(filename);

    if (!safeFilename) {
      return {
        status: false,
        status_code: 400,
        message: "Invalid filename",
        data: null,
      };
    }

    const device = await DeviceRepositories.existingDevice({ samId });

    if (!device) {
      return {
        status: false,
        status_code: 404,
        message: "Device not found",
        data: null,
      };
    }

    const connection = await this.connectToRaspi({ samId });
    if (!connection.status) {
      return {
        status: false,
        status_code: 503,
        message: "Device not connected. Please connect first.",
        data: null,
      };
    }
    try {
      const configResult = await RaspiRepositories.getConfig({
        ip: device.deviceIP,
      });
      const speedLimit = Number(configResult?.speed_limit);

      const result = await RaspiRepositories.getJsonFilename({
        ip: device.deviceIP,
        filename: safeFilename,
      });
      const dataResult = (Array.isArray(result.data) && result.data) || [];

      const dataCollected = await this.saveCollectedItems({
        items: dataResult,
        device,
        samId,
        speedLimit,
      });

      await LogsServices.createLog({
        activity: `Collected ${dataCollected.length} logs and videos from device ${samId} using manual insert`,
      });

      return {
        status: true,
        status_code: 200,
        message: "All logs saved to database, video or not",
        data: dataCollected,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: null,
      };
    }
  }
}

export default RaspiServices;
