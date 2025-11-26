declare namespace Express {
  export interface Request {
    user?: {
      id: number;
      roleId: number;
      username: string;
      permissions: Record<string, Record<string, boolean>>;
    };
  }
}
