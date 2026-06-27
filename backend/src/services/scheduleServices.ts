import ScheduleRepository from "../repositories/scheduleRepository";
import DeviceRepository from "../repositories/deviceRepositories";
import RaspiServices from "./raspiServices";
import LogsServices from "./logServices";
import logger from "../utils/logger";
import cron from "node-cron";
import moment from "moment-timezone";
import type { ServiceResponse } from "../types/api";

type ScheduledJob = ReturnType<typeof cron.schedule>;

class ScheduleService {
  static jobs: Record<string, ScheduledJob | ScheduledJob[]> = {};

  static normalizeTime(time: string | Date | null | undefined): string | null {
    if (!time) return null;

    if (typeof time === "string") {
      const parts = time.split(":");
      if (parts.length >= 2) {
        return `${parts[0]}:${parts[1]}`;
      }
    }

    const m = moment(time);
    return m.format("HH:mm");
  }

  static generateCronExp(hhmm: string, type: string): string | string[] {
    const [hour, minute] = hhmm.split(":").map((v) => parseInt(v));

    if (type === "daily") {
      return `${minute} ${hour} * * *`;
    }

    if (type === "12h") {
      const hour2 = (hour + 12) % 24;
      return [`${minute} ${hour} * * *`, `${minute} ${hour2} * * *`];
    }

    throw new Error("Unknown schedule type: " + type);
  }

  static async createJob(
    scheduleId: number,
    samId: string,
    startTime: string | Date | null | undefined,
    type: string
  ): Promise<void> {
    const device = await DeviceRepository.existingDevice({ samId });

    if (!device) {
      logger.warn({ samId }, "Scheduler device not found");
      return;
    }

    const timezone: string = "Asia/Jakarta";

    const normalized = this.normalizeTime(startTime);
    const cronExpOrArray = this.generateCronExp(normalized!, type);

    const jobKey = `${scheduleId}_${samId}`;

    if (this.jobs[jobKey]) {
      if (Array.isArray(this.jobs[jobKey])) {
        (this.jobs[jobKey] as ScheduledJob[]).forEach((j) => j.stop());
      } else {
        (this.jobs[jobKey] as ScheduledJob).stop();
      }
      delete this.jobs[jobKey];
    }

    if (Array.isArray(cronExpOrArray)) {
      this.jobs[jobKey] = [];

      for (const cronExp of cronExpOrArray) {
        const job = cron.schedule(
          cronExp,
          async () => {
            logger.info({ scheduleId, samId }, "Scheduler cron job executed");
            await RaspiServices.collectData({ samId });
            await LogsServices.createLog({
              activity: `Schedule ${scheduleId} executed for ${samId}`,
            });
          },
          { timezone }
        );
        (this.jobs[jobKey] as ScheduledJob[]).push(job);
      }

      logger.info({ samId, normalized, timezone }, "Scheduler created 12h cron jobs");
      return;
    }

    const job = cron.schedule(
      cronExpOrArray,
      async () => {
        logger.info({ scheduleId, samId }, "Scheduler cron job executed");
        await RaspiServices.collectData({ samId });
        await LogsServices.createLog({
          activity: `Schedule ${scheduleId} executed for ${samId}`,
        });
      },
      { timezone }
    );

    this.jobs[jobKey] = job;

    logger.info(
      { samId, normalized, timezone, cron: cronExpOrArray },
      "Scheduler job created"
    );
  }

  static async startSchedule({
    samIds,
    startTime,
    type,
  }: {
    samIds: string[];
    startTime: string | Date;
    type: string;
  }): Promise<ServiceResponse<any>> {
    try {
      const normalized = this.normalizeTime(startTime);

      const exists = await ScheduleRepository.findScheduleBySamIds(samIds);

      if (exists.length > 0) {
        for (const schedule of exists) {
          await ScheduleRepository.updateSchedule(schedule.id, {
            samIds: JSON.stringify(samIds),
            startTime: normalized,
            type,
            isActive: true,
          });

          for (const samId of samIds) {
            await this.createJob(schedule.id, samId, normalized, type);
          }

          await LogsServices.createLog({
            activity: `Updated schedule ${schedule.id}`,
          });
        }

        return {
          status: true,
          status_code: 200,
          message: "Schedule updated",
        };
      }

      const newSchedule = await ScheduleRepository.createSchedule({
        samIds: JSON.stringify(samIds),
        startTime: normalized,
        type,
      });

      for (const samId of samIds) {
        await this.createJob(newSchedule.id, samId, normalized, type);
      }

      return {
        status: true,
        status_code: 200,
        message: "Schedule created",
        data: newSchedule,
      };
    } catch (err) {
      logger.error({ err }, "Scheduler start error");
      return {
        status: false,
        status_code: 500,
        message: (err as Error).message,
      };
    }
  }

  static stopJobsForSamIds(samIds: string[]): void {
    for (const samId of samIds) {
      const keysToRemove = Object.keys(this.jobs).filter((key) =>
        key.endsWith(`_${samId}`)
      );

      for (const key of keysToRemove) {
        const job = this.jobs[key];
        if (Array.isArray(job)) {
          job.forEach((j) => j.stop());
        } else {
          job?.stop();
        }
        delete this.jobs[key];
      }
    }
  }

  static async stopSchedule({
    samIds,
  }: {
    samIds: string[];
  }): Promise<ServiceResponse<any>> {
    try {
      if (!samIds || !Array.isArray(samIds) || samIds.length === 0) {
        return {
          status: false,
          status_code: 400,
          message: "samIds is required",
        };
      }

      this.stopJobsForSamIds(samIds);
      const deactivated = await ScheduleRepository.deactivateBySamIds(samIds);

      await LogsServices.createLog({
        activity: `Stopped schedule for ${samIds.join(", ")}`,
      });

      return {
        status: true,
        status_code: 200,
        message: "Schedule stopped",
        data: deactivated,
      };
    } catch (err) {
      logger.error({ err }, "Scheduler stop error");
      return {
        status: false,
        status_code: 500,
        message: (err as Error).message,
      };
    }
  }

  static async listSchedules(): Promise<ServiceResponse<any>> {
    try {
      const schedules = await ScheduleRepository.getAllSchedules();
      return {
        status: true,
        status_code: 200,
        message: "Schedules retrieved",
        data: schedules,
      };
    } catch (err) {
      logger.error({ err }, "Scheduler list error");
      return {
        status: false,
        status_code: 500,
        message: (err as Error).message,
        data: [],
      };
    }
  }

  static async listActiveSchedules(): Promise<ServiceResponse<any>> {
    try {
      const schedules = await ScheduleRepository.getActiveSchedules(true);
      return {
        status: true,
        status_code: 200,
        message: "Active schedules retrieved",
        data: schedules,
      };
    } catch (err) {
      logger.error({ err }, "Scheduler list active error");
      return {
        status: false,
        status_code: 500,
        message: (err as Error).message,
        data: [],
      };
    }
  }

  static async loadSchedules(): Promise<ServiceResponse<any>> {
    try {
      const schedules = await ScheduleRepository.getActiveSchedules(true);

      for (const schedule of schedules) {
        const samIds = JSON.parse(schedule.samIds || "[]");

        for (const samId of samIds) {
          await this.createJob(
            schedule.id,
            samId,
            schedule.startTime,
            schedule.type
          );
        }
      }

      logger.info({ count: schedules.length }, "Scheduler loaded schedules");

      return {
        status: true,
        status_code: 200,
        message: `Loaded ${schedules.length} schedules`,
        data: schedules,
      };
    } catch (err) {
      logger.error({ err }, "Scheduler loadSchedules error");
      return {
        status: false,
        status_code: 500,
        message: (err as Error).message,
        data: [],
      };
    }
  }
}

export default ScheduleService;
