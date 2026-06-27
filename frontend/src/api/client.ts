import axios, { type AxiosError } from "axios";
import { uri } from "@/utils/uri";

export const apiClient = axios.create({
  baseURL: uri,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface ApiResponse<T> {
  status: boolean;
  status_code?: number;
  message?: string;
  data: T;
}

export function getErrorMessage(error: unknown, fallback = "Request failed"): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>;
    return axiosError.response?.data?.message ?? axiosError.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
