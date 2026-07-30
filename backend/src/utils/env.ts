import dotenv from "dotenv";

dotenv.config();

const portValue = process.env.PORT;

export const env = {
  PORT: portValue ? Number(portValue) : 3001,
  DATABASE_URL: process.env.DATABASE_URL ?? ""
};