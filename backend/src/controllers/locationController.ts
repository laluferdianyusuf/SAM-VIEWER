// @ts-nocheck
import { Request, Response } from "express";
import LocationService from "../services/locationServices";

class LocationController {
  static async createLocation(req: Request, res: Response) {
    const { loc } = req.body;

    const { status, status_code, message, data } =
      await LocationService.createLocation({
        loc,
      });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }

  static async getAllLocation(req: Request, res: Response) {
    const { status, status_code, message, data } =
      await LocationService.getAllLocation();

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }

  static async updateLocation(req: Request, res: Response) {
    const { id } = req.params;
    const { loc } = req.body;
    const { status, status_code, message, data } =
      await LocationService.updateLocation({ id, loc });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }

  static async deleteLocation(req: Request, res: Response) {
    const { id } = req.params;
    const { status, status_code, message, data } =
      await LocationService.deleteLocation({ id });

    res.status(status_code).send({
      status,
      status_code,
      message,
      data,
    });
  }
}

export default LocationController;
