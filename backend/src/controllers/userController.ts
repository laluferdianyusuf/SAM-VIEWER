// @ts-nocheck
import { Request, Response } from "express";
import UserServices from "../services/userServices";
import { sanitizeUser } from "../utils/sanitizeUser";

const createUser = async (req: Request, res: Response) => {
  const { username, password, credential } = req.body;
  const { status, status_code, message, data } = await UserServices.register({
    username,
    password,
    credential,
    requester: req.users,
  });
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const login = async (req: Request, res: Response) => {
  const { username, password, credential } = req.body;
  const { status, status_code, message, data } = await UserServices.login({
    username,
    password,
    credential,
  });

  if (status && data?.token) {
    res.cookie("token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
  }

  res.status(status_code).send({
    status,
    status_code,
    message,
    data: data ? { user: data.user } : null,
  });
};

const updateUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { username, credential } = req.body;
  const { status, status_code, message, data } = await UserServices.updateUser(
    {
      userId,
      username,
      credential,
      requester: req.users,
    }
  );
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const deleteUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { status, status_code, message, data } = await UserServices.deleteUser(
    {
      userId,
    }
  );
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const getAllUser = async (req: Request, res: Response) => {
  const { status, status_code, message, data } = await UserServices.listUser(
    req.query
  );
  res.status(status_code).send({
    status,
    status_code,
    message,
    data,
  });
};

const currentUser = async (req: Request, res: Response) => {
  res.status(200).send({
    status: true,
    message: "You are logged in with this user",
    data: { user: sanitizeUser(req.users) },
  });
};

const logout = async (req: Request, res: Response) => {
  res.clearCookie("token");
  res.status(200).send({
    status: true,
    message: "Logout successful",
  });
};

export {
  createUser,
  login,
  updateUser,
  deleteUser,
  getAllUser,
  currentUser,
  logout,
};
