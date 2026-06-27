import prisma from "../lib/prisma";

class UserRepositories {
  static async createUser({
    userId,
    username,
    password,
    credential,
  }: {
    userId: string;
    username: string;
    password: string;
    credential: string;
  }) {
    return prisma.user.create({
      data: {
        userId,
        username,
        password,
        credential,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  static async existingUsername({ username }: { username: string }) {
    return prisma.user.findFirst({ where: { username } });
  }

  static async updateUser({
    userId,
    username,
    credential,
  }: {
    userId: string;
    username?: string;
    credential?: string;
  }) {
    return prisma.user.update({
      where: { userId },
      data: {
        ...(username !== undefined ? { username } : {}),
        ...(credential !== undefined ? { credential } : {}),
        updatedAt: new Date(),
      },
    });
  }

  static async listUser({
    limit,
    offset,
  }: { limit?: number; offset?: number } = {}) {
    return prisma.user.findMany({
      orderBy: { userId: "asc" },
      ...(limit !== undefined
        ? { take: limit, skip: offset ?? 0 }
        : {}),
    });
  }

  static async countUsers() {
    return prisma.user.count();
  }

  static async deleteUser({ userId }: { userId: string }) {
    return prisma.user.delete({ where: { userId } });
  }

  static async findOneUserId({ userId }: { userId: string }) {
    return prisma.user.findUnique({ where: { userId } });
  }
}

export default UserRepositories;
