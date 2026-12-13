import { Request, Response } from "express";
import { UserService } from "../services/user.service";
import { catchAsync } from "../utils/catchAsync";

export const getUsers = catchAsync(async (_req: Request, res: Response) => {
  const users = await UserService.getAllUsers();
  res.status(200).json({ success: true, data: users });
});

export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const user = await UserService.getUserById(req.params.id);
  res.status(200).json({ success: true, data: user });
});

export const createUser = catchAsync(async (req: Request, res: Response) => {
  const { name, email } = req.body;
  const user = await UserService.createUser({ name, email });
  res.status(201).json({ success: true, data: user });
});
