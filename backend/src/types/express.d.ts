// Augment Express Request to include the decoded JWT payload
declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id: string;
        email: string;
        iat: number;
        exp: number;
      };
    }
  }
}

export {};
