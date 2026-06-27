import LogRepository from "../repositories/logRepository";
import { parsePagination, buildPaginationMeta } from "../utils/pagination";
import type { ServiceResponse, PaginationMeta } from "../types/api";

class LogsServices {
  static async createLog({
    activity,
  }: {
    activity: string;
  }): Promise<ServiceResponse<any>> {
    try {
      if (!activity) {
        return {
          status: false,
          status_code: 403,
          message: "Activity is required",
          data: null,
        };
      }
      const create = await LogRepository.createLog({ activity });

      return {
        status: true,
        status_code: 201,
        message: "Log created",
        data: create,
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

  static async getAllLogs(
    query: Record<string, unknown> = {}
  ): Promise<ServiceResponse<{ logs: any; pagination?: PaginationMeta } | null>> {
    try {
      const pagination = parsePagination(query);
      const findOptions = pagination.paginate
        ? { limit: pagination.limit, offset: pagination.offset }
        : {};

      const rows = await LogRepository.getAllLogs(findOptions);

      if (!rows) {
        return {
          status: false,
          status_code: 404,
          message: "No logs found",
          data: null,
        };
      }

      const responseData: { logs: any; pagination?: PaginationMeta } = {
        logs: rows,
      };

      if (pagination.paginate) {
        const total = await LogRepository.countLogs();
        responseData.pagination = buildPaginationMeta({
          page: pagination.page,
          limit: pagination.limit,
          total,
        });
      }

      return {
        status: true,
        status_code: 200,
        message: "Log retrieved",
        data: responseData,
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

export default LogsServices;
