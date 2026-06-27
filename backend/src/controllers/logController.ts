// @ts-nocheck
import { Request, Response } from "express";
import LogServices from "../services/logServices";

class LogsController {
  static async getAllLogs(req: Request, res: Response) {
    const { status, status_code, message, data } =
      await LogServices.getAllLogs(req.query);

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }
}

export default LogsController;
