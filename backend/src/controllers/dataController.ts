// @ts-nocheck
import { Request, Response } from "express";
import dataServices from "../services/dataServices";

const createVideo = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { speed } = req.body;
  const video = req.file;
  const { status, status_code, message, data } = await dataServices.createVideo(
    {
      samId: samId,
      video: video,
      speed: speed,
    }
  );

  res.status(status_code).send({
    status: status,
    status_code: status_code,
    message: message,
    data: data,
  });
};

const getSpeedByCategory = async (req: Request, res: Response) => {
  const { category } = req.query;
  const { status, status_code, message, data } =
    await dataServices.getSpeedByCategory({
      category: category,
    });

  res.status(status_code).send({
    status: status,
    status_code: status_code,
    message: message,
    data: data,
  });
};

const filterData = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { minSpeed, maxSpeed, startDate, endDate, category } = req.query;
  const { status, status_code, message, data } = await dataServices.findData({
    samId,
    minSpeed,
    maxSpeed,
    startDate,
    endDate,
    category,
  });

  res.status(status_code).send({
    status: status,
    status_code: status_code,
    message: message,
    data: data,
  });
};

const getAllData = async (req: Request, res: Response) => {
  const { samId } = req.params;
  const { page, limit } = req.query;
  const { status, status_code, message, data } = await dataServices.getAllData({
    samId,
    page,
    limit,
  });

  res.status(status_code).send({
    status: status,
    status_code: status_code,
    message: message,
    data: data,
  });
};

const getTrafficByFilter = async (req: Request, res: Response) => {
  const { samId, filterType, filterValue } = req.query;

  const { status, status_code, message, data } =
    await dataServices.getTrafficByFilter({
      samId,
      filterType,
      filterValue,
    });
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getSummaryData = async (req: Request, res: Response) => {
  const { status, status_code, message, data } =
    await dataServices.getSummaryData();
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

export {
  createVideo,
  getSpeedByCategory,
  filterData,
  getAllData,
  getTrafficByFilter,
  getSummaryData,
};
