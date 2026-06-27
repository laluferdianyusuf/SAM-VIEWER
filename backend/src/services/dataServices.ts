import DataRepositories from "../repositories/dataRepositories";
import DeviceRepositories from "../repositories/deviceRepositories";
import { uploadToGCS } from "../utils/gcs";
import fs from "fs";
import path from "path";
import { generateLogTable } from "../utils/table";
import EmailRepository from "../repositories/emailRepository";
import EmailService from "./emailServices";
import logger from "../utils/logger";
import { parsePagination, buildPaginationMeta } from "../utils/pagination";
import {
  applySpeedCalibration,
  getDeviceCalibration,
} from "../utils/speedCalibration";
import type { ServiceResponse, PaginationMeta } from "../types/api";

const LOCAL_SAVE_PATH = "D:/VideosRaspi";

interface MulterFile {
  originalname: string;
  buffer: Buffer;
}

class DataServices {
  static validateFields(fields: Record<string, unknown>): string | null {
    for (const [key, value] of Object.entries(fields)) {
      if (!value) {
        return `${key.charAt(0).toUpperCase() + key.slice(1)} is required`;
      }
    }
    return null;
  }

  static async createVideo({
    video,
    speed,
    samId,
  }: {
    video: MulterFile;
    speed: number;
    samId: string;
  }): Promise<ServiceResponse<{ data: any } | null>> {
    try {
      const error = this.validateFields({ video, speed, samId });
      if (error) {
        return {
          status: false,
          status_code: 400,
          message: error,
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

      const rawSpeed = Number(speed);
      const calibration = getDeviceCalibration(device);
      const calibratedSpeed = applySpeedCalibration(rawSpeed, calibration);

      let category = "";
      if (calibratedSpeed > 99) category = "over speed";
      else if (calibratedSpeed > 30 && calibratedSpeed <= 99)
        category = "average speed";
      else category = "low speed";

      const samFolder = path.join(LOCAL_SAVE_PATH, samId);
      if (!fs.existsSync(samFolder)) {
        fs.mkdirSync(samFolder, { recursive: true });
      }

      const fileName = `${Date.now()}_${video.originalname}`;
      const localPath = path.join(samFolder, fileName);

      fs.writeFileSync(localPath, video.buffer);

      const gcsPath = `${samId}/${fileName}`;
      const gcsUrl = await uploadToGCS(localPath, gcsPath);

      const saveData = await DataRepositories.createVideo({
        deviceId: device.deviceId,
        samId,
        speed: calibratedSpeed,
        speedRaw: rawSpeed,
        video: gcsUrl,
        category,
        createdAt: new Date(),
      });

      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }

      return {
        status: true,
        status_code: 200,
        message: "Video uploaded successfully",
        data: { data: saveData },
      };
    } catch (error) {
      logger.error({ err: error }, "Create video error");
      return {
        status: false,
        status_code: 500,
        message: "Server error: " + (error as Error).message,
        data: null,
      };
    }
  }

  static async getSpeedByCategory({
    category,
  }: {
    category: string;
  }): Promise<ServiceResponse<{ data: any }>> {
    try {
      const getSpeed = await DataRepositories.getSpeedByCategory({
        category: category,
      });

      if (!getSpeed) {
        return {
          status: false,
          status_code: 404,
          message: `Speed with category ${category} not found`,
          data: { data: null },
        };
      }

      return {
        status: true,
        status_code: 200,
        message: "data retrieved",
        data: { data: getSpeed },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server error" + error,
        data: {
          data: null,
        },
      };
    }
  }

  static async findData({
    minSpeed,
    maxSpeed,
    category,
    samId,
    startDate,
    endDate,
  }: {
    minSpeed?: string | number;
    maxSpeed?: string | number;
    category?: string;
    samId?: string;
    startDate?: string | Date;
    endDate?: string | Date;
  }): Promise<ServiceResponse<{ data: any } | null>> {
    try {
      const parsedMinSpeed = minSpeed ? Number(minSpeed) : null;
      const parsedMaxSpeed = maxSpeed ? Number(maxSpeed) : null;
      const parsedStartDate = startDate ? new Date(startDate) : null;
      const parsedEndDate = endDate ? new Date(endDate) : null;

      const findData = await DataRepositories.findData({
        minSpeed: parsedMinSpeed,
        maxSpeed: parsedMaxSpeed,
        category,
        samId,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
      });

      return {
        status: true,
        status_code: 200,
        message: "Data Retrieved",
        data: { data: findData },
      };
    } catch (error) {
      logger.error({ err: error }, "findData service error");
      return {
        status: false,
        status_code: 500,
        message: "Server error: " + (error as Error).message,
        data: null,
      };
    }
  }

  static async getAllData({
    samId,
    page,
    limit,
  }: {
    samId: string;
    page?: string | number;
    limit?: string | number;
  }): Promise<ServiceResponse<{ data: any; pagination?: PaginationMeta } | null>> {
    try {
      const pagination = parsePagination({
        page: page !== undefined ? String(page) : undefined,
        limit: limit !== undefined ? String(limit) : undefined,
      });
      const findOptions = pagination.paginate
        ? { samId, limit: pagination.limit, offset: pagination.offset }
        : { samId };

      const rows = await DataRepositories.getAllData(findOptions);
      const responseData: { data: any; pagination?: PaginationMeta } = {
        data: rows,
      };

      if (pagination.paginate) {
        const total = await DataRepositories.countBySamId({ samId });
        responseData.pagination = buildPaginationMeta({
          page: pagination.page,
          limit: pagination.limit,
          total,
        });
      }

      return {
        status: true,
        status_code: 200,
        message: "Successfully",
        data: responseData,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server error: " + (error as Error).message,
        data: null,
      };
    }
  }

  static async sendYesterdayReport(): Promise<void> {
    const today = new Date();
    const startDate = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() - 1,
        0,
        0,
        0,
        0
      )
    );

    const endDate = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() - 1,
        23,
        59,
        59,
        999
      )
    );

    logger.debug({ startDate, endDate }, "Yesterday report UTC range");

    const data = await DataRepositories.getAllDataYesterday({
      startDate: startDate,
      endDate: endDate,
    });

    if (!data || data.length === 0) {
      logger.info("No data yesterday — email skipped");
      return;
    }

    const htmlTable = generateLogTable(data);

    const recipients = await EmailRepository.getAllEmail();

    if (recipients.length === 0) {
      logger.info("No active email recipients");
      return;
    }

    const dateStr = `${startDate.toLocaleDateString(
      "id-ID"
    )} - ${endDate.toLocaleDateString("id-ID")}`;

    const htmlContent = `<p>Berikut laporan log tanggal <b>${dateStr}</b>:</p>
      ${htmlTable}
      <p>Untuk melihat data lebih lengkap, klik link berikut:</p>
      <p><a href="${process.env.APP_URL}/" target="_blank">${process.env.APP_URL}/</a></p>`;

    await EmailService.sendEmail(
      recipients,
      `Daily Log Report - ${dateStr}`,
      htmlContent
    );
  }

  static async getTrafficByFilter({
    samId,
    filterType,
    filterValue,
  }: {
    samId: string;
    filterType: string;
    filterValue: string;
  }): Promise<ServiceResponse<any>> {
    try {
      if (!samId) {
        return {
          status: false,
          status_code: 403,
          message: "SamId Required",
          data: null,
        };
      }

      const result = await DataRepositories.findByFilter({
        samId,
        filterType,
        filterValue,
      });

      return {
        status: true,
        status_code: 200,
        message: "Successfully",
        data: result,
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

  static async getSummaryData(): Promise<ServiceResponse<any>> {
    try {
      const result = await DataRepositories.getSummaryBySam();

      return {
        status: true,
        status_code: 200,
        message: "Successfully",
        data: result,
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
}

export default DataServices;
