import prisma from "../lib/prisma";
import { parseTimeString } from "../lib/time";

class ScheduleRepository {
  static async createSchedule({
    samIds,
    startTime,
    type,
  }: {
    samIds: string;
    startTime: string;
    type: string;
  }) {
    return prisma.schedule.create({
      data: {
        samIds,
        startTime:
          typeof startTime === "string"
            ? parseTimeString(startTime)
            : (startTime as Date),
        type,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  static async getActiveSchedules(isActive = true) {
    return prisma.schedule.findMany({ where: { isActive } });
  }

  static async getAllSchedules() {
    return prisma.schedule.findMany();
  }

  static async findScheduleBySamIds(samIds: string[]) {
    return prisma.schedule.findMany({
      where: {
        isActive: true,
        OR: samIds.map((samId) => ({ samIds: { contains: samId } })),
      },
    });
  }

  static async updateSchedule(id: number, payload: Record<string, unknown>) {
    await prisma.schedule.update({
      where: { id },
      data: { ...payload, updatedAt: new Date() },
    });
    return prisma.schedule.findUnique({ where: { id } });
  }

  static async stopSchedule({ id }: { id: number }) {
    await prisma.schedule.update({
      where: { id },
      data: { isActive: false, updatedAt: new Date() },
    });
    return prisma.schedule.findUnique({ where: { id } });
  }

  static async deactivateBySamIds(samIds: string[]) {
    const schedules = await this.findScheduleBySamIds(samIds);
    for (const schedule of schedules) {
      await prisma.schedule.update({
        where: { id: schedule.id },
        data: { isActive: false, updatedAt: new Date() },
      });
    }
    return schedules;
  }
}

export default ScheduleRepository;
