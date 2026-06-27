import prisma from "../lib/prisma";
import { Prisma } from "@prisma/client";

class DataRepositories {
  static async getSpeedByCategory({ category }: { category: string }) {
    return prisma.dataRecord.findMany({
      where: { category },
      include: {
        device: {
          select: {
            deviceIP: true,
            cameraIP: true,
            cameraType: true,
            location: true,
          },
        },
      },
    });
  }

  static async createVideo({
    deviceId,
    samId,
    speed,
    speedRaw,
    video,
    localVideo,
    category,
    createdAt,
  }: {
    deviceId: string;
    samId: string;
    speed: number;
    speedRaw?: number | null;
    video: string;
    localVideo?: string | null;
    category: string;
    createdAt: Date;
  }) {
    return prisma.dataRecord.create({
      data: {
        deviceId,
        samId,
        speed,
        speedRaw: speedRaw ?? speed,
        video,
        localVideo,
        category,
        createdAt,
        updatedAt: new Date(),
      },
    });
  }

  static async findOneVideo({ videoUrl }: { videoUrl: string }) {
    return prisma.dataRecord.findFirst({ where: { video: videoUrl } });
  }

  static async findVideosByUrls(videoUrls: string[]) {
    const urls = [...new Set(videoUrls.filter(Boolean))];
    if (urls.length === 0) return [];

    return prisma.dataRecord.findMany({
      where: { video: { in: urls } },
      select: { video: true },
    });
  }

  static async findByFilter({
    samId,
    filterType,
    filterValue,
  }: {
    samId?: string;
    filterType?: string;
    filterValue?: string;
  }) {
    const where: Prisma.DataRecordWhereInput = {};

    if (samId) {
      where.samId = samId;
    }

    if (filterType && filterValue) {
      let startDate: Date | undefined;
      let endDate: Date | undefined;

      if (filterType === "day") {
        startDate = new Date(`${filterValue}T00:00:00`);
        endDate = new Date(`${filterValue}T23:59:59`);
      } else if (filterType === "month") {
        const [year, month] = filterValue.split("-");
        startDate = new Date(Number(year), Number(month) - 1, 1, 0, 0, 0);
        endDate = new Date(Number(year), Number(month), 0, 23, 59, 59);
      } else if (filterType === "year") {
        const year = Number(filterValue);
        startDate = new Date(year, 0, 1, 0, 0, 0);
        endDate = new Date(year, 11, 31, 23, 59, 59);
      }

      if (startDate && endDate) {
        where.createdAt = { gte: startDate, lte: endDate };
      }
    }

    return prisma.dataRecord.findMany({
      where,
      orderBy: { createdAt: "asc" },
      select: { id: true, samId: true, speed: true, createdAt: true },
    });
  }

  static async findData({
    samId,
    minSpeed,
    maxSpeed,
    startDate,
    endDate,
    category,
  }: {
    samId?: string;
    minSpeed?: number;
    maxSpeed?: number;
    startDate?: Date | string;
    endDate?: Date | string;
    category?: string;
  }) {
    const where: Prisma.DataRecordWhereInput = {};

    if (samId) where.samId = samId;

    if (minSpeed !== undefined || maxSpeed !== undefined) {
      where.speed = {};
      if (minSpeed !== undefined) where.speed.gte = Number(minSpeed);
      if (maxSpeed !== undefined) where.speed.lte = Number(maxSpeed);
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    if (category && category !== "all") {
      where.category = category;
    }

    return prisma.dataRecord.findMany({ where });
  }

  static async getAllData({
    samId,
    limit,
    offset,
  }: { samId?: string; limit?: number; offset?: number } = {}) {
    return prisma.dataRecord.findMany({
      where: { samId },
      orderBy: { createdAt: "desc" },
      ...(limit !== undefined ? { take: limit, skip: offset ?? 0 } : {}),
    });
  }

  static async countBySamId({ samId }: { samId: string }) {
    return prisma.dataRecord.count({ where: { samId } });
  }

  static async getAllDataByTime({
    startDate,
    endDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) {
    return prisma.dataRecord.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      orderBy: { createdAt: "asc" },
    });
  }

  static async getAllDataYesterday({
    startDate,
    endDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) {
    return prisma.dataRecord.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        category: "over speed",
        video: { not: null, notIn: ["tidak ada url", ""] },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  static async getSummaryBySam() {
    const rows = await prisma.$queryRaw<
      Array<{
        samId: string;
        totalRecords: bigint;
        averageSpeed: number | null;
        overSpeed: bigint;
      }>
    >`
      SELECT
        "samId",
        COUNT(id)::bigint AS "totalRecords",
        AVG(speed) AS "averageSpeed",
        SUM(CASE WHEN category = 'over speed' THEN 1 ELSE 0 END)::bigint AS "overSpeed"
      FROM "data"
      WHERE "samId" IS NOT NULL
      GROUP BY "samId"
      ORDER BY "samId" ASC
    `;

    return rows.map((item) => ({
      samId: item.samId,
      totalRecords: Number(item.totalRecords) || 0,
      averageSpeed:
        item.averageSpeed !== null
          ? Number(Number(item.averageSpeed).toFixed(2))
          : 0,
      overSpeed: Number(item.overSpeed) || 0,
    }));
  }

  static async updateData({
    oldSamId,
    newSamId,
  }: {
    oldSamId: string;
    newSamId: string;
  }) {
    return prisma.dataRecord.updateMany({
      where: { samId: oldSamId },
      data: { samId: newSamId, updatedAt: new Date() },
    });
  }
}

export default DataRepositories;
