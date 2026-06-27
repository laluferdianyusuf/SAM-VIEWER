import LocationRepository from "../repositories/locationRepository";
import type { ServiceResponse } from "../types/api";

class LocationService {
  static async createLocation({
    loc,
  }: {
    loc: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const existingLocation = await LocationRepository.getByLocation({ loc });

      if (existingLocation) {
        return {
          status: false,
          status_code: 403,
          message: "Location already exist",
          data: null,
        };
      }

      if (!loc) {
        return {
          status: false,
          status_code: 403,
          message: "All fields are required",
          data: null,
        };
      }

      const create = await LocationRepository.createLocation({
        loc,
      });

      return {
        status: true,
        status_code: 201,
        message: "Location created successfully",
        data: create,
      };
    } catch (error) {
      console.log(error);

      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }

  static async getAllLocation(): Promise<ServiceResponse<any>> {
    try {
      const get = await LocationRepository.getAllLocation();

      return {
        status: true,
        status_code: 200,
        message: "Location retrieved successfully",
        data: get,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }

  static async updateLocation({
    id,
    loc,
  }: {
    id: number | string;
    loc: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const numericId = Number(id);
      const getLoc = await LocationRepository.getById({ id: numericId });

      if (!getLoc) {
        return {
          status: false,
          status_code: 404,
          message: "No location found",
          data: null,
        };
      }

      const update = await LocationRepository.updateLocation({
        id: numericId,
        loc,
      });
      return {
        status: true,
        status_code: 200,
        message: "Location updated successfully",
        data: update,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }

  static async deleteLocation({
    id,
  }: {
    id: number | string;
  }): Promise<ServiceResponse<any>> {
    try {
      const numericId = Number(id);
      const getLoc = await LocationRepository.getById({ id: numericId });

      if (!getLoc) {
        return {
          status: false,
          status_code: 404,
          message: "No devices found",
          data: null,
        };
      }

      const deleted = await LocationRepository.deleteLocation({ id: numericId });
      return {
        status: true,
        status_code: 200,
        message: "Location deleted successfully",
        data: deleted,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Server Error" + error,
        data: null,
      };
    }
  }
}

export default LocationService;
