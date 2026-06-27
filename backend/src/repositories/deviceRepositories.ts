import prisma from "../lib/prisma";

class DeviceRepositories {
  static async addDevice(data: Record<string, unknown>) {
    return prisma.device.create({
      data: {
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Parameters<typeof prisma.device.create>[0]["data"],
    });
  }

  static async updateDevice(params: Record<string, unknown>) {
    const { deviceId, ...rest } = params;
    return prisma.device.update({
      where: { deviceId: String(deviceId) },
      data: { ...rest, updatedAt: new Date() } as Parameters<
        typeof prisma.device.update
      >[0]["data"],
    });
  }

  static async existingDevice({ samId }: { samId: string }) {
    return prisma.device.findFirst({ where: { samId } });
  }

  static async existingDeviceId({ deviceId }: { deviceId: string }) {
    return prisma.device.findUnique({ where: { deviceId } });
  }

  static async getAllDevice() {
    return prisma.device.findMany();
  }

  static async deleteDevice({ samId }: { samId: string }) {
    return prisma.device.deleteMany({ where: { samId } });
  }
}

export default DeviceRepositories;
