import toast from "react-hot-toast";
import { getErrorMessage } from "@/api/client";

export const notify = {
  success: (message: string) => toast.success(message),
  error: (error: unknown, fallback = "Something went wrong") =>
    toast.error(getErrorMessage(error, fallback)),
  loading: (message: string) => toast.loading(message),
  dismiss: (id?: string) => toast.dismiss(id),
};
