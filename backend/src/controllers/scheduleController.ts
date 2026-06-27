// @ts-nocheck
import { Request, Response } from "express";
import ScheduleService from "../services/scheduleServices";

const createSchedule = async (req: Request, res: Response) => {
  const { samIds, startTime, type } = req.body;
  const { status, status_code, message, data } =
    await ScheduleService.startSchedule({
      samIds,
      startTime,
      type,
    });

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const stopSchedule = async (req: Request, res: Response) => {
  const { samIds } = req.body;
  const { status, status_code, message, data } =
    await ScheduleService.stopSchedule({ samIds });

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getAllSchedules = async (req: Request, res: Response) => {
  const { status, status_code, message, data } =
    await ScheduleService.listSchedules();

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const listActiveSchedules = async (req: Request, res: Response) => {
  const { status, status_code, message, data } =
    await ScheduleService.listActiveSchedules();

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const loadSchedules = async (req: Request, res: Response) => {
  const { status, status_code, message, data } =
    await ScheduleService.loadSchedules();

  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

export {
  createSchedule,
  stopSchedule,
  getAllSchedules,
  loadSchedules,
  listActiveSchedules,
};
