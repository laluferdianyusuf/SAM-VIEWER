import DeviceRepositories from "../repositories/deviceRepositories";
import { v4 as uuidv4 } from "uuid";
import checkDiskSpace from "check-disk-space";
import DataRepositories from "../repositories/dataRepositories";
import type { ServiceResponse } from "../types/api";
import {
  applySpeedCalibration,
  calculateSinglePointCalibration,
  calculateTwoPointCalibration,
  getDeviceCalibration,
  normalizeCalibration,
  type SpeedCalibration,
} from "../utils/speedCalibration";

class DeviceServices {
  static async addDevice({
    samId,
    deviceIP,
    deviceRootFolder,
    cameraIP,
    cameraType,
    location,
    utc,
    timezone,
  }: {
    samId: string;
    deviceIP: string;
    deviceRootFolder: string;
    cameraIP: string;
    cameraType: string;
    location: string;
    utc?: string;
    timezone?: string;
  }): Promise<ServiceResponse<{ device: any }>> {
    try {
      if (
        !samId ||
        !deviceIP ||
        !deviceRootFolder ||
        !cameraIP ||
        !cameraType ||
        !location
      ) {
        return {
          status: false,
          status_code: 400,
          message: "Fields are required",
          data: { device: null },
        };
      }

      const existingDevice = await DeviceRepositories.existingDevice({
        samId,
      });
      if (existingDevice) {
        return {
          status: false,
          status_code: 400,
          message: "Device has been added",
          data: { device: null },
        };
      }
      const addDevice = await DeviceRepositories.addDevice({
        deviceId: uuidv4(),
        samId,
        deviceIP,
        deviceRootFolder,
        cameraIP,
        cameraType,
        location,
        utc,
        timezone,
      });
      return {
        status: true,
        status_code: 201,
        message: "device successfully added",
        data: { device: addDevice },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: error as any,
        data: { device: null },
      };
    }
  }

  static async updateDevice({
    deviceId,
    samId,
    deviceIP,
    deviceRootFolder,
    cameraIP,
    cameraType,
    cameraRootFolder,
    location,
    utc,
    timezone,
  }: {
    deviceId: string;
    samId?: string;
    deviceIP?: string;
    deviceRootFolder?: string;
    cameraIP?: string;
    cameraType?: string;
    cameraRootFolder?: string;
    location?: string;
    utc?: string;
    timezone?: string;
  }): Promise<ServiceResponse<{ device: any }>> {
    try {
      const getDevice = await DeviceRepositories.existingDeviceId({ deviceId });
      if (!getDevice) {
        return {
          status: false,
          status_code: 404,
          message: "Can't find device",
          data: { device: null },
        };
      }

      const keepOld = (value: any, oldValue: any) => {
        if (value === undefined || value === null) return oldValue;
        if (typeof value === "string" && value.trim() === "") return oldValue;
        return value;
      };

      const newSamId = samId && samId.trim() !== "" ? samId : getDevice.samId;

      const updateData: Record<string, any> = {
        deviceId,
        samId: newSamId,
        deviceIP: keepOld(deviceIP, getDevice.deviceIP),
        deviceRootFolder: keepOld(deviceRootFolder, getDevice.deviceRootFolder),
        cameraIP: keepOld(cameraIP, getDevice.cameraIP),
        cameraRootFolder: keepOld(cameraRootFolder, getDevice.cameraRootFolder),
        cameraType: keepOld(cameraType, getDevice.cameraType),
        location: keepOld(location, getDevice.location),
        utc: keepOld(utc, getDevice.utc),
        timezone: keepOld(timezone, getDevice.timezone),
      };

      const toUpdate: Record<string, any> = {};
      Object.keys(updateData).forEach((k) => {
        if (k === "deviceId") return;
        if (updateData[k] !== getDevice[k]) toUpdate[k] = updateData[k];
      });

      const updateDevice = await DeviceRepositories.updateDevice({
        deviceId,
        ...toUpdate,
      });

      if (newSamId !== getDevice.samId) {
        await DataRepositories.updateData({
          oldSamId: getDevice.samId,
          newSamId: newSamId,
        });
      }

      return {
        status: true,
        status_code: 200,
        message: "Device updated successfully",
        data: { device: updateDevice },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message || (error as any),
        data: { device: null },
      };
    }
  }

  static async deleteDevice({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<{ device: any }>> {
    try {
      const getDevice = await DeviceRepositories.existingDevice({ samId });

      if (!getDevice) {
        return {
          status: false,
          status_code: 401,
          message: "Can't find device to delete",
          data: { device: null },
        };
      }
      const deletedDevice = await DeviceRepositories.deleteDevice({ samId });
      return {
        status: true,
        status_code: 200,
        message: "Successfully deleted device",
        data: { device: deletedDevice },
      };
    } catch (error) {
      console.log(error);
      return {
        status: false,
        status_code: 500,
        message: error as any,
        data: { device: null },
      };
    }
  }

  static async getAllDevice(): Promise<
    ServiceResponse<{ device: any }> | undefined
  > {
    try {
      const getAllDevice = await DeviceRepositories.getAllDevice();

      if (getAllDevice) {
        return {
          status: true,
          status_code: 201,
          message: "Successfully get all device",
          data: { device: getAllDevice },
        };
      }
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: error as any,
        data: { device: null },
      };
    }
  }

  static async getSystemDiskSpace(
    drivePath = "/"
  ): Promise<ServiceResponse<any>> {
    try {
      const diskSpace = await checkDiskSpace(drivePath);

      const total = diskSpace.size;
      const free = diskSpace.free;
      const used = total - free;
      const usedPercent = ((used / total) * 100).toFixed(2);
      const availablePercent = ((free / total) * 100).toFixed(2);

      return {
        status: true,
        status_code: 200,
        message: "Successfully retrieved disk space information",
        data: {
          path: drivePath,
          total: DeviceServices.formatBytes(total),
          used: DeviceServices.formatBytes(used),
          free: DeviceServices.formatBytes(free),
          usedPercent: `${usedPercent}%`,
          availablePercent: `${availablePercent}%`,
        },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Error" + error,
        data: null,
      };
    }
  }

  static formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  static async getSpeedCalibration({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<{ calibration: SpeedCalibration & { updatedAt?: Date | null } }>> {
    try {
      const device = await DeviceRepositories.existingDevice({ samId });
      if (!device) {
        return {
          status: false,
          status_code: 404,
          message: "Device not found",
          data: { calibration: null as any },
        };
      }

      const calibration = getDeviceCalibration(device);
      return {
        status: true,
        status_code: 200,
        message: "Speed calibration retrieved",
        data: {
          calibration: {
            ...calibration,
            updatedAt: device.speedCalUpdatedAt,
          },
        },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: (error as Error).message,
        data: { calibration: null as any },
      };
    }
  }

  static resolveCalibrationInput(input: {
    factor?: number;
    offset?: number;
    rawSpeed?: number;
    actualSpeed?: number;
    rawSpeed2?: number;
    actualSpeed2?: number;
  }): SpeedCalibration {
    const hasManual =
      input.factor !== undefined || input.offset !== undefined;
    const hasTwoPoint =
      input.rawSpeed2 != null &&
      input.actualSpeed2 != null &&
      input.rawSpeed != null &&
      input.actualSpeed != null;
    const hasSinglePoint =
      input.rawSpeed != null && input.actualSpeed != null;

    if (hasManual) {
      return normalizeCalibration(input.factor, input.offset);
    }

    if (hasTwoPoint) {
      return calculateTwoPointCalibration(
        Number(input.rawSpeed),
        Number(input.actualSpeed),
        Number(input.rawSpeed2),
        Number(input.actualSpeed2)
      );
    }

    if (hasSinglePoint) {
      return calculateSinglePointCalibration(
        Number(input.rawSpeed),
        Number(input.actualSpeed)
      );
    }

    throw new Error(
      "Berikan factor/offset manual, atau pasangan rawSpeed+actualSpeed (opsional titik kedua)"
    );
  }

  static previewSpeedCalibration(input: {
    rawSpeed: number;
    factor?: number;
    offset?: number;
    actualSpeed?: number;
    rawSpeed2?: number;
    actualSpeed2?: number;
  }) {
    const calibration = DeviceServices.resolveCalibrationInput(input);
    const calibrated = applySpeedCalibration(input.rawSpeed, calibration);

    return {
      calibration,
      preview: {
        rawSpeed: input.rawSpeed,
        calibratedSpeed: calibrated,
      },
    };
  }

  static async updateSpeedCalibration({
    samId,
    factor,
    offset,
    rawSpeed,
    actualSpeed,
    rawSpeed2,
    actualSpeed2,
  }: {
    samId: string;
    factor?: number;
    offset?: number;
    rawSpeed?: number;
    actualSpeed?: number;
    rawSpeed2?: number;
    actualSpeed2?: number;
  }): Promise<ServiceResponse<{ calibration: SpeedCalibration }>> {
    try {
      const device = await DeviceRepositories.existingDevice({ samId });
      if (!device) {
        return {
          status: false,
          status_code: 404,
          message: "Device not found",
          data: { calibration: null as any },
        };
      }

      const calibration = DeviceServices.resolveCalibrationInput({
        factor,
        offset,
        rawSpeed,
        actualSpeed,
        rawSpeed2,
        actualSpeed2,
      });

      await DeviceRepositories.updateDevice({
        deviceId: device.deviceId,
        speedCalFactor: calibration.factor,
        speedCalOffset: calibration.offset,
        speedCalUpdatedAt: new Date(),
      });

      return {
        status: true,
        status_code: 200,
        message: "Speed calibration saved",
        data: { calibration },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 400,
        message: (error as Error).message,
        data: { calibration: null as any },
      };
    }
  }

  static async resetSpeedCalibration({
    samId,
  }: {
    samId: string;
  }): Promise<ServiceResponse<{ calibration: SpeedCalibration }>> {
    return DeviceServices.updateSpeedCalibration({
      samId,
      factor: 1,
      offset: 0,
    });
  }
}

export default DeviceServices;
