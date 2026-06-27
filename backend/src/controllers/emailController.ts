// @ts-nocheck
import { Request, Response } from "express";
import EmailService from "../services/emailServices";

class EmailController {
  static async createEmail(req: Request, res: Response) {
    const { emailName } = req.body;
    const { status, status_code, message, data } =
      await EmailService.createEmail({ emailName });
    res.status(status_code).send({
      status: status,
      status_code: status_code,
      message: message,
      data: data,
    });
  }

  static async getEmails(req: Request, res: Response) {
    const { sort, order } = req.query;
    const { status, status_code, message, data } = await EmailService.getEmails(
      { sort, order }
    );
    res.status(status_code).send({
      status: status,
      status_code: status_code,
      message: message,
      data: data,
    });
  }

  static async getEmailByEmail(req: Request, res: Response) {
    const { emailName } = req.params;
    const { status, status_code, message, data } =
      await EmailService.getEmailByEmail({ emailName });
    res.status(status_code).send({
      status: status,
      status_code: status_code,
      message: message,
      data: data,
    });
  }

  static async updateEmail(req: Request, res: Response) {
    const { id } = req.params;
    const { emailName } = req.body;
    const { status, status_code, message, data } =
      await EmailService.updateEmail({ id, emailName });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }

  static async deleteEmail(req: Request, res: Response) {
    const { id } = req.params;
    const { status, status_code, message, data } =
      await EmailService.deleteEmail({ id });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }
}

export default EmailController;
