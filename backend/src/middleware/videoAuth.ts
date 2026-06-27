import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT } from "../lib/const";
import UserRepositories from "../repositories/userRepositories";
import { sanitizeUser } from "../utils/sanitizeUser";

interface JwtPayload {
  username: string;
}

export async function authenticateVideoRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    if (req.cookies?.token) {
      token = req.cookies.token;
    } else if (req.query?.token && typeof req.query.token === "string") {
      token = req.query.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      res.status(401).json({
        status: false,
        status_code: 401,
        message: "Unauthorized: authentication required to access videos",
      });
      return;
    }

    if (!JWT.SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, JWT.SECRET) as JwtPayload;
    const user = await UserRepositories.existingUsername({
      username: decoded.username,
    });

    if (!user) {
      res.status(401).json({
        status: false,
        status_code: 401,
        message: "Invalid or expired token",
      });
      return;
    }

    req.users = sanitizeUser(user);
    next();
  } catch {
    res.status(401).json({
      status: false,
      status_code: 401,
      message: "Invalid or expired token",
    });
  }
}
