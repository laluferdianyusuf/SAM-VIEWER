import prisma from "../lib/prisma";

class LogsRepository {
  static async createLog({ activity }: { activity: string }) {
    return prisma.log.create({
      data: {
        activity,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  static async getAllLogs({
    limit,
    offset,
  }: { limit?: number; offset?: number } = {}) {
    return prisma.log.findMany({
      orderBy: { createdAt: "desc" },
      ...(limit !== undefined ? { take: limit, skip: offset ?? 0 } : {}),
    });
  }

  static async countLogs() {
    return prisma.log.count();
  }
}

export default LogsRepository;
