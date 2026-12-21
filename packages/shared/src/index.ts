export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export * from './quest';
export * from './evaluator';
