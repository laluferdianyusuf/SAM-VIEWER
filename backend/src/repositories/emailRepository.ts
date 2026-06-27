import prisma from "../lib/prisma";
import { Prisma } from "@prisma/client";

class EmailRepository {
  static async createEmail({ emailName }: { emailName: string }) {
    return prisma.email.create({
      data: {
        emailName,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  static async getOneEmail({ emailName }: { emailName: string }) {
    return prisma.email.findFirst({ where: { emailName } });
  }

  static async getEmailByEmail({ emailName }: { emailName: string }) {
    return prisma.email.findMany({ where: { emailName } });
  }

  static async getAllEmail() {
    const emails = await prisma.email.findMany({
      select: { emailName: true },
    });
    return emails.map((e) => e.emailName);
  }

  static async getEmailById({ id }: { id: number }) {
    return prisma.email.findUnique({ where: { id } });
  }

  static async getEmails({
    sort = "id",
    order = "ASC",
  }: { sort?: string; order?: string } = {}) {
    const allowedSorts = ["id", "emailName"] as const;
    const sortField = allowedSorts.includes(sort as (typeof allowedSorts)[number])
      ? (sort as (typeof allowedSorts)[number])
      : "id";
    const sortOrder = order.toUpperCase() === "DESC" ? "desc" : "asc";

    return prisma.email.findMany({
      orderBy: { [sortField]: sortOrder } as Prisma.EmailOrderByWithRelationInput,
    });
  }

  static async updateEmail({
    id,
    emailName,
  }: {
    id: number;
    emailName: string;
  }) {
    await prisma.email.update({
      where: { id },
      data: { emailName, updatedAt: new Date() },
    });
    return prisma.email.findUnique({ where: { id } });
  }

  static async deleteEmail({ id }: { id: number }) {
    const deleted = await prisma.email.deleteMany({ where: { id } });
    return deleted.count > 0;
  }
}

export default EmailRepository;
