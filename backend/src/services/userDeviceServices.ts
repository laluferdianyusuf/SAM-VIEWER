import DeviceRepositories from "../repositories/deviceRepositories";
import UserDeviceRepository from "../repositories/userDeviceRepository";
import UserRepositories from "../repositories/userRepositories";
import type { ServiceResponse } from "../types/api";

const UserDeviceService = {
  async assignDeviceToUser({
    userId,
    deviceId,
  }: {
    userId: string;
    deviceId: string | string[];
  }): Promise<ServiceResponse<any>> {
    try {
      const lookupDeviceId = Array.isArray(deviceId) ? deviceId[0] : deviceId;
      const device = await DeviceRepositories.existingDeviceId({
        deviceId: lookupDeviceId,
      });
      const user = await UserRepositories.findOneUserId({ userId });

      if (!user || !device) {
        return {
          status: false,
          status_code: 404,
          message: `User with ID ${userId} or Device with ID ${deviceId} not found`,
          data: null,
        };
      }

      if (Array.isArray(deviceId)) {
        const result: any[] = [];

        for (const id of deviceId) {
          const relation = await UserDeviceRepository.assignDeviceToUser({
            userId,
            deviceId: id,
          });

          result.push(relation);
        }
        return {
          status: true,
          status_code: 201,
          message: `Device successfully assigned to user`,
          data: result,
        };
      } else {
        const relation = await UserDeviceRepository.assignDeviceToUser({
          userId,
          deviceId,
        });
        return {
          status: true,
          status_code: 201,
          message: `Device assigned successfully`,
          data: relation,
        };
      }
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: `Failed to assign device to user: ${(error as Error).message}`,
        data: null,
      };
    }
  },

  async getDevicesByUser(userId: string): Promise<ServiceResponse<any>> {
    try {
      const user = await UserRepositories.findOneUserId({ userId });

      if (!user) {
        return {
          status: false,
          status_code: 404,
          message: `User with ID ${userId} not found`,
          data: null,
        };
      }

      const devices = await UserDeviceRepository.getDevicesByUser(userId);

      return {
        status: true,
        status_code: 200,
        message: `Devices fetched successfully for user ID ${userId}`,
        data: devices,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: `Failed to fetch devices: ${(error as Error).message}`,
        data: null,
      };
    }
  },

  async removeDeviceFromUser({
    userId,
    deviceId,
  }: {
    userId: string;
    deviceId: string | string[];
  }): Promise<ServiceResponse<any>> {
    try {
      const deletedCount = await UserDeviceRepository.removeDeviceFromUser({
        userId,
        deviceId,
      });

      if (deletedCount === 0) {
        return {
          status: false,
          status_code: 404,
          message: `No relations found for User ${userId} with provided device(s)`,
          data: null,
        };
      }

      return {
        status: true,
        status_code: 200,
        message: `Successfully removed ${deletedCount} device(s) from user ${userId}`,
        data: {
          userId,
          deviceId,
          deletedCount,
        },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: `Failed to remove device(s) from user: ${(error as Error).message}`,
        data: null,
      };
    }
  },

  async getUsersByDevice(deviceId: string): Promise<ServiceResponse<any>> {
    try {
      const device = await DeviceRepositories.existingDeviceId({ deviceId });

      if (!device) {
        return {
          status: false,
          status_code: 404,
          message: `Device with ID ${deviceId} not found`,
          data: null,
        };
      }

      const users = await UserDeviceRepository.getUsersByDevice(deviceId);

      return {
        status: true,
        status_code: 200,
        message: `Users fetched successfully for device ID ${deviceId}`,
        data: users,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: `Failed to fetch users by device: ${(error as Error).message}`,
        data: null,
      };
    }
  },

  async accessibleDevices({
    userId,
  }: {
    userId: string;
  }): Promise<ServiceResponse<any>> {
    if (!userId) {
      return {
        status: false,
        status_code: 403,
        message: "User ID is required",
        data: null,
      };
    }
    try {
      const findUser = await UserRepositories.findOneUserId({ userId });
      if (!findUser) {
        return {
          status: false,
          status_code: 404,
          message: "No user found",
          data: null,
        };
      }

      const accessibleData = await UserDeviceRepository.accessibleDevices({
        userId,
      });

      return {
        status: true,
        status_code: 200,
        message: "Accessible retrieved",
        data: accessibleData,
      };
    } catch (error) {
      console.log(error);

      return {
        status: false,
        status_code: 500,
        message: "Server error" + error,
        data: null,
      };
    }
  },
};

export default UserDeviceService;
