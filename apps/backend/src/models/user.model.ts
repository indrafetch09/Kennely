import { UserDTO } from "@career-expert-system/shared";

export class UserModel {
  private static users: UserDTO[] = [
    {
      id: "1",
      name: "Alice Developer",
      email: "alice@example.com",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Bob Engineer",
      email: "bob@example.com",
      createdAt: new Date().toISOString(),
    },
  ];

  static async findAll(): Promise<UserDTO[]> {
    return this.users;
  }

  static async findById(id: string): Promise<UserDTO | null> {
    return this.users.find((u) => u.id === id) || null;
  }

  static async create(data: { name: string; email: string }): Promise<UserDTO> {
    const newUser: UserDTO = {
      id: String(Date.now()),
      name: data.name,
      email: data.email,
      createdAt: new Date().toISOString(),
    };
    this.users.push(newUser);
    return newUser;
  }
}
