import UserRepositories from "../repositories/userRepositories";
import { v4 as uuidv4 } from "uuid";
import jwt, { type SignOptions } from "jsonwebtoken";
import bcrypt from "bcrypt";
import { JWT, CREDENTIAL } from "../lib/const";
import { sanitizeUser, sanitizeUsers } from "../utils/sanitizeUser";
import { parsePagination, buildPaginationMeta } from "../utils/pagination";
import type {
  ServiceResponse,
  SafeUser,
  PaginationMeta,
  Requester,
} from "../types/api";

interface UserListData {
  user: SafeUser[] | null;
  pagination?: PaginationMeta;
}

interface LoginData {
  user: SafeUser | null;
  token?: string;
}

class UserServices {
  static resolveCredential(
    requesterCredential: string | undefined,
    requestedCredential: string | undefined
  ): string | null {
    const allowed = Object.values(CREDENTIAL) as string[];
    const target =
      requestedCredential && allowed.includes(requestedCredential)
        ? requestedCredential
        : CREDENTIAL.OPERATOR;

    if (requesterCredential === CREDENTIAL.SUPERADMIN) {
      return target;
    }

    if (requesterCredential === CREDENTIAL.ADMIN) {
      if (target === CREDENTIAL.SUPERADMIN) {
        return null;
      }
      return target;
    }

    return null;
  }

  static async register({
    username,
    password,
    credential,
    requester,
  }: {
    username: string;
    password: string;
    credential?: string;
    requester?: Requester;
  }): Promise<ServiceResponse<{ user: SafeUser | null }>> {
    try {
      if (!username) {
        return {
          status: false,
          status_code: 400,
          message: "Username is required",
          data: { user: null },
        };
      }
      if (!password) {
        return {
          status: false,
          status_code: 400,
          message: "password is required",
          data: { user: null },
        };
      } else if (password.length < 8) {
        return {
          status: false,
          status_code: 400,
          message: "password must be 8 character",
          data: { user: null },
        };
      }

      const resolvedCredential = this.resolveCredential(
        requester?.credential,
        credential
      );

      if (!resolvedCredential) {
        return {
          status: false,
          status_code: 403,
          message: "Not allowed to assign this credential level",
          data: { user: null },
        };
      }

      const existingUsername = await UserRepositories.existingUsername({
        username,
      });

      if (existingUsername) {
        return {
          status: false,
          status_code: 400,
          message: "Username has been used",
          data: { user: null },
        };
      }
      const createUser = await UserRepositories.createUser({
        userId: uuidv4(),
        username,
        password: await bcrypt.hash(password, JWT.SALT_ROUND),
        credential: resolvedCredential,
      });
      return {
        status: true,
        status_code: 200,
        message: "Register successfully",
        data: { user: sanitizeUser(createUser) },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Registration failed",
        data: { user: null },
      };
    }
  }

  static async login({
    username,
    password,
    credential,
  }: {
    username: string;
    password: string;
    credential: string;
  }): Promise<ServiceResponse<LoginData>> {
    try {
      const getUser = await UserRepositories.existingUsername({ username });
      if (!getUser) {
        return {
          status: false,
          status_code: 404,
          message: "Can't find user",
          data: { user: null },
        };
      }
      if (credential !== getUser.credential) {
        return {
          status: false,
          status_code: 403,
          message: `You're login with ${credential}, which is wrong!`,
          data: { user: null },
        };
      }

      const isPasswordCorrect = bcrypt.compareSync(password, getUser.password);
      if (!isPasswordCorrect) {
        return {
          status: false,
          status_code: 404,
          message: "Password doesn't match",
          data: { user: null },
        };
      }
      const token = jwt.sign(
        {
          userId: getUser.userId,
          username: getUser.username,
          credential: credential,
        },
        JWT.SECRET as string,
        { expiresIn: JWT.EXPIRED } as SignOptions
      );
      return {
        status: true,
        status_code: 200,
        message: "Login successfully",
        data: { user: sanitizeUser(getUser), token: token },
      };
    } catch (error) {
      console.error("Login error:", (error as Error).message);
      return {
        status: false,
        status_code: 500,
        message: "Login failed",
        data: { user: null },
      };
    }
  }

  static async updateUser({
    userId,
    username,
    credential,
    requester,
  }: {
    userId: string;
    username?: string;
    credential?: string;
    requester?: Requester;
  }): Promise<ServiceResponse<{ user: SafeUser | null }>> {
    try {
      const getUser = await UserRepositories.findOneUserId({ userId });

      if (!getUser) {
        return {
          status: false,
          status_code: 404,
          message: "Can't find user",
          data: { user: null },
        };
      }

      let resolvedCredential = getUser.credential;
      if (credential && credential !== getUser.credential) {
        resolvedCredential = this.resolveCredential(
          requester?.credential,
          credential
        );
        if (!resolvedCredential) {
          return {
            status: false,
            status_code: 403,
            message: "Not allowed to assign this credential level",
            data: { user: null },
          };
        }
      }

      await UserRepositories.updateUser({
        userId,
        username,
        credential: resolvedCredential,
      });

      const updatedUser = await UserRepositories.findOneUserId({ userId });

      return {
        status: true,
        status_code: 200,
        message: "Successfuly updated user",
        data: { user: sanitizeUser(updatedUser) },
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Update failed",
        data: { user: null },
      };
    }
  }

  static async deleteUser({
    userId,
  }: {
    userId: string;
  }): Promise<ServiceResponse<{ user: SafeUser | null }>> {
    try {
      const getUser = await UserRepositories.findOneUserId({ userId });
      if (!getUser) {
        return {
          status: false,
          status_code: 404,
          message: "Can't find user to delete",
          data: { user: null },
        };
      }
      await UserRepositories.deleteUser({ userId });
      return {
        status: true,
        status_code: 200,
        message: "Successfully deleted user",
        data: { user: sanitizeUser(getUser) },
      };
    } catch (error) {
      console.error("Delete user error:", (error as Error).message);

      return {
        status: false,
        status_code: 500,
        message: "Delete failed",
        data: { user: null },
      };
    }
  }

  static async listUser(
    query: Record<string, unknown> = {}
  ): Promise<ServiceResponse<UserListData>> {
    try {
      const pagination = parsePagination(query);
      const findOptions = pagination.paginate
        ? { limit: pagination.limit, offset: pagination.offset }
        : {};

      const getAllUser = await UserRepositories.listUser(findOptions);

      const responseData: UserListData = { user: sanitizeUsers(getAllUser) };

      if (pagination.paginate) {
        const total = await UserRepositories.countUsers();
        responseData.pagination = buildPaginationMeta({
          page: pagination.page,
          limit: pagination.limit,
          total,
        });
      }

      return {
        status: true,
        status_code: 200,
        message: "Succesfully get all user",
        data: responseData,
      };
    } catch (error) {
      return {
        status: false,
        status_code: 500,
        message: "Failed to fetch users",
        data: { user: null },
      };
    }
  }
}

export default UserServices;
