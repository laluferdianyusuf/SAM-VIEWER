export interface ServiceResponse<T = unknown> {
  status: boolean;
  status_code: number;
  message: string;
  data?: T | null;
}

export interface SafeUser {
  id?: number;
  userId: string;
  username: string;
  credential: string;
  createdAt?: Date;
  updatedAt?: Date;
  [key: string]: unknown;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Requester {
  id?: number;
  userId?: string;
  username?: string;
  credential?: string;
}
