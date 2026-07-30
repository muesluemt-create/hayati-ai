import { prisma } from "../../database/prisma";

export type CreateUserInput = {
  email: string;
  name?: string | null;
  organizationId: string;
};

export const listUsers = async () => {
  return prisma.user.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });
};

export const createUser = async (input: CreateUserInput) => {
  return prisma.user.create({
    data: {
      email: input.email,
      name: input.name ?? null,
      organizationId: input.organizationId
    }
  });
};
