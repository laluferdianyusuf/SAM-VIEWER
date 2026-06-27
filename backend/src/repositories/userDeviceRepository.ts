import prisma from "../lib/prisma";
import { CREDENTIAL } from "../lib/const";

const UserDeviceRepository = {
  async assignDeviceToUser({
    userId,
    deviceId,
  }: {
    userId: string;
    deviceId: string;
  }) {
    return prisma.userDevice.create({
      data: {
        userId,
        deviceId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  },

  async getDevicesByUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { userId },
      include: {
        devices: {
          include: { device: true },
        },
      },
    });

    if (!user) return null;

    return {
      ...user,
      devices: user.devices.map((row) => row.device),
    };
  },

  async removeDeviceFromUser({
    userId,
    deviceId,
  }: {
    userId: string;
    deviceId: string | string[];
  }) {
    const ids = Array.isArray(deviceId) ? deviceId : [deviceId];
    const result = await prisma.userDevice.deleteMany({
      where: {
        userId,
        deviceId: { in: ids },
      },
    });
    return result.count;
  },

  async getUsersByDevice(deviceId: string) {
    const device = await prisma.device.findUnique({
      where: { deviceId },
      include: {
        users: {
          include: { user: true },
        },
      },
    });

    if (!device) return null;

    return {
      ...device,
      users: device.users.map((row) => row.user),
    };
  },

  async accessibleDevices({ userId }: { userId: string }) {
    const user = await prisma.user.findUnique({ where: { userId } });

    if (!user) return [];

    if (user.credential === CREDENTIAL.SUPERADMIN) {
      return prisma.device.findMany({
        select: { deviceId: true, samId: true },
      });
    }

    return prisma.device.findMany({
      where: {
        users: { some: { userId } },
      },
      select: { deviceId: true, samId: true },
    });
  },
};

export default UserDeviceRepository;
