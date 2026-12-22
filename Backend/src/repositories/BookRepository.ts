import { prisma } from "../lib/prisma.js";
import type { ReadingStatus } from "../generated/prisma/enums.js";

interface CreateBookDTO {
  title: string;
  author: string;
  totalPages?: number;
  currentPage?: number;
  status?: ReadingStatus;
  rating?: number;
  review?: string;
  userId: string;
}

interface UpdateBookDTO {
  title?: string;
  author?: string;
  totalPages?: number;
  currentPage?: number;
  status?: ReadingStatus;
  rating?: number;
  review?: string;
}

const bookRepository = {
  async create(data: CreateBookDTO) {
    return prisma.book.create({ data });
  },

  async findAllByUser(userId: string) {
    return prisma.book.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findAById(id: string) {
    return prisma.book.findUnique({
      where: { id },
      include: {
        quotes: true,
      },
    });
  },

  async update(id: string, data: UpdateBookDTO) {
    return prisma.book.update({
      where: { id },
      data,
    });
  },
  async delete(id: string) {
    return prisma.book.delete({
      where: { id },
    });
  },
};

export { bookRepository };
export type { CreateBookDTO, UpdateBookDTO };
