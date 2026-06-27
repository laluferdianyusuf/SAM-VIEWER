import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT, CREDENTIAL } from "../lib/const";
import UserRepositories from "../repositories/userRepositories";
import { sanitizeUser } from "../utils/sanitizeUser";
import logger from "../utils/logger";

interface JwtPayload {
  username: string;
}

export const authentication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    if (req.cookies?.token) {
      token = req.cookies.token;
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
        message: "Unauthorized: Token not found",
        data: { user: null },
      });
      return;
    }

    if (!JWT.SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, JWT.SECRET) as JwtPayload;

    const getUser = await UserRepositories.existingUsername({
      username: decoded.username,
    });

    if (!getUser) {
      res.status(401).json({
        status: false,
        status_code: 401,
        message: "Invalid or expired token",
        data: { user: null },
      });
      return;
    }

    req.users = sanitizeUser(getUser);
    next();
  } catch (error) {
    logger.warn({ err: error }, "Authentication failed");
    res.status(401).json({
      status: false,
      status_code: 401,
      message: "Invalid or expired token",
      data: { user: null },
    });
  }
};

export const isAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const user = req.users;
  if (
    user &&
    (user.credential === CREDENTIAL.ADMIN ||
      user.credential === CREDENTIAL.SUPERADMIN)
  ) {
    next();
    return;
  }
  res.status(403).json({
    status: false,
    status_code: 403,
    message: "Must be an admin or superadmin to access this page",
    data: { user: null },
  });
};
