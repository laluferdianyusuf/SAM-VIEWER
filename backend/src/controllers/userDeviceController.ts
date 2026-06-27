// @ts-nocheck
import { Request, Response } from "express";
import UserDeviceService from "../services/userDeviceServices";

const UserDeviceController = {
  async assignDeviceToUser(req: Request, res: Response) {
    const { userId, deviceId } = req.body;

    const { status, status_code, message, data } =
      await UserDeviceService.assignDeviceToUser({
        userId,
        deviceId,
      });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  },

  async getDevicesByUser(req: Request, res: Response) {
    const { userId } = req.params;
    const { status, status_code, message, data } =
      await UserDeviceService.getDevicesByUser(userId);

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  },

  async removeDeviceFromUser(req: Request, res: Response) {
    const { userId, deviceId } = req.body;

    const { status, status_code, message, data } =
      await UserDeviceService.removeDeviceFromUser({ userId, deviceId });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  },

  async getUsersByDevice(req: Request, res: Response) {
    const { deviceId } = req.params;

    const { status, status_code, message, data } =
      await UserDeviceService.getUsersByDevice(deviceId);

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  },

  async accessibleDevices(req: Request, res: Response) {
    const user = req.users;
    const { status, status_code, message, data } =
      await UserDeviceService.accessibleDevices({ userId: user.userId });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  },
};

export default UserDeviceController;
