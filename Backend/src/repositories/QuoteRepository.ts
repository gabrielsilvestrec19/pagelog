import { prisma } from "../lib/prisma.js";

interface CreateQuoteDTO {
  content: string;
  page?: number;
  bookId: string;
  userId: string;
}

interface UpdateQuoteDTO {
  content?: string;
  page?: number;
}

const quoteRepository = {
  async create(data: CreateQuoteDTO) {
    return prisma.quote.create({
      data,
    });
  },

  async findById(id: string) {
    return prisma.quote.findUnique({
      where: { id },
    });
  },

  async findAllByBook(bookId: string) {
    return prisma.quote.findMany({
      where: { bookId },
      orderBy: { page: "asc" },
    });
  },

  async update(id: string, data: UpdateQuoteDTO) {
    return prisma.quote.update({
      where: { id },
      data,
    });
  },
  async delete(id: string) {
    return prisma.quote.delete({
      where: { id },
    });
  },
};

export { quoteRepository};
export type { CreateQuoteDTO, UpdateQuoteDTO }