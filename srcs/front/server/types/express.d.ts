declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string };
      apiGateway?: {
        event?: {
          body?: string;
          isBase64Encoded?: boolean;
        };
      };
    }
  }
}
export {};
