// @ts-nocheck
import { Request, Response } from "express";
import DeviceServices from "../services/deviceServices";
import { sanitizeDrivePath } from "../utils/security";

const addDevice = async (req: Request, res: Response) => {
  const {
    samId,
    deviceIP,
    deviceRootFolder,
    cameraIP,
    cameraType,
    location,
    utc,
    timezone,
  } = req.body;
  const { status, status_code, message, data } = await DeviceServices.addDevice(
    {
      samId,
      deviceIP,
      deviceRootFolder,
      cameraIP,
      cameraType,
      location,
      utc,
      timezone,
    }
  );
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const updateDevice = async (req: Request, res: Response) => {
  const { deviceId } = req.params;
  const {
    samId,
    deviceIP,
    deviceUsername,
    deviceRootFolder,
    cameraIP,
    cameraType,
    location,
    utc,
    timezone,
  } = req.body;

  const { status, status_code, message, data } =
    await DeviceServices.updateDevice({
      deviceId,
      samId,
      deviceIP,
      deviceUsername,
      deviceRootFolder,
      cameraIP,
      cameraType,
      location,
      utc,
      timezone,
    });

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const deleteDeviceHandler = async (req: Request, res: Response) => {
  const { samId } = req.params;

  const { status, status_code, message, data } =
    await DeviceServices.deleteDevice({ samId: samId });

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getAllDevice = async (req: Request, res: Response) => {
  const { status, status_code, message, data } =
    await DeviceServices.getAllDevice();
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getSystemInfo = async (req: Request, res: Response) => {
  const drivePath = sanitizeDrivePath(req.query.path);
  const { status, status_code, message, data } =
    await DeviceServices.getSystemDiskSpace(drivePath);
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getSpeedCalibration = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { status, status_code, message, data } =
    await DeviceServices.getSpeedCalibration({ samId });
  res.status(status_code).send({ status, status_code, message, data });
};

const previewSpeedCalibration = async (req: Request, res: Response) => {
  try {
    const preview = DeviceServices.previewSpeedCalibration(req.body);
    res.status(200).send({
      status: true,
      status_code: 200,
      message: "Calibration preview",
      data: preview,
    });
  } catch (error) {
    res.status(400).send({
      status: false,
      status_code: 400,
      message: (error as Error).message,
      data: null,
    });
  }
};

const updateSpeedCalibration = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { status, status_code, message, data } =
    await DeviceServices.updateSpeedCalibration({ samId, ...req.body });
  res.status(status_code).send({ status, status_code, message, data });
};

const resetSpeedCalibration = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { status, status_code, message, data } =
    await DeviceServices.resetSpeedCalibration({ samId });
  res.status(status_code).send({ status, status_code, message, data });
};

export {
  addDevice,
  updateDevice,
  deleteDeviceHandler as deleteDevice,
  getAllDevice,
  getSystemInfo,
  getSpeedCalibration,
  previewSpeedCalibration,
  updateSpeedCalibration,
  resetSpeedCalibration,
};
