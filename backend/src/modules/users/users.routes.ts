import { Router } from "express";
import { createUser, listUsers } from "./users.service";

const usersRouter = Router();

usersRouter.get("/users", async (_req, res) => {
  try {
    const users = await listUsers();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to load users", error });
  }
});

usersRouter.post("/users", async (req, res) => {
  try {
    const user = await createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: "Failed to create user", error });
  }
});

export { usersRouter };