import prisma from "../lib/prisma";

class LocationRepository {
  static async createLocation({ loc }: { loc: string }) {
    return prisma.location.create({
      data: {
        location: loc,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  static async getAllLocation() {
    return prisma.location.findMany({ orderBy: { location: "asc" } });
  }

  static async getById({ id }: { id: number }) {
    return prisma.location.findUnique({ where: { id } });
  }

  static async getByLocation({ loc }: { loc: string }) {
    return prisma.location.findFirst({ where: { location: loc } });
  }

  static async updateLocation({ id, loc }: { id: number; loc: string }) {
    await prisma.location.update({
      where: { id },
      data: { location: loc, updatedAt: new Date() },
    });
    return prisma.location.findUnique({ where: { id } });
  }

  static async deleteLocation({ id }: { id: number }) {
    const deleted = await prisma.location.deleteMany({ where: { id } });
    return deleted.count > 0;
  }
}

export default LocationRepository;
