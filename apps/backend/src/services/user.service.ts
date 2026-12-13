import { UserModel } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { UserDTO } from "@career-expert-system/shared";

export class UserService {
  static async getAllUsers(): Promise<UserDTO[]> {
    return await UserModel.findAll();
  }

  static async getUserById(id: string): Promise<UserDTO> {
    const user = await UserModel.findById(id);
    if (!user) {
      throw ApiError.notFound(`User with id ${id} not found`);
    }
    return user;
  }

  static async createUser(data: {
    name: string;
    email: string;
  }): Promise<UserDTO> {
    if (!data.name || !data.email) {
      throw ApiError.badRequest("Name and email are required");
    }
    return await UserModel.create(data);
  }
}
