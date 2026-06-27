import { useCallback, useState } from "react";
import {
  useUsers,
  useRegisterUser,
  useUpdateUser,
  useDeleteUser,
} from "@/hooks/queries/useUsers";
import type { User } from "@/types/types";
import { getErrorMessage } from "@/api/client";

interface UserDataProps {
  closeModal?: () => void;
}

export function useUserData({ closeModal }: UserDataProps = {}) {
  const { data: allUsers = [], refetch: refetchUsers } = useUsers();
  const registerMutation = useRegisterUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isLoading =
    registerMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const registerUser = useCallback(
    async (payload: {
      username: string;
      password: string;
      credential: string;
    }) => {
      setError(null);
      setSuccess(null);
      try {
        const res = await registerMutation.mutateAsync(payload);
        setSuccess("Users registered");
        await refetchUsers();
        return res.data?.data?.user as User;
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Failed to registration"));
        throw err;
      }
    },
    [registerMutation, refetchUsers]
  );

  const validateAllUsers = useCallback(async () => {
    setError(null);
    try {
      await refetchUsers();
    } catch {
      setError("Failed to fetch users");
    }
  }, [refetchUsers]);

  const updateUserData = useCallback(
    async (payload: {
      id: number | string;
      username?: string;
      password?: string;
      credential?: string;
    }) => {
      setError(null);
      setSuccess(null);
      try {
        const { id, ...data } = payload;
        await updateMutation.mutateAsync({ userId: String(id), data });
        setSuccess("User updated successfully");
        await refetchUsers();
      } catch {
        setError("Failed update user");
      }
    },
    [updateMutation, refetchUsers]
  );

  const deleteUserData = useCallback(
    async (id: string) => {
      setError(null);
      setSuccess(null);
      try {
        await deleteMutation.mutateAsync(id);
        setSuccess("User deleted");
        await refetchUsers();
      } catch {
        setError("Failed delete user");
      } finally {
        closeModal?.();
      }
    },
    [deleteMutation, refetchUsers, closeModal]
  );

  return {
    validateAllUsers,
    user: null,
    allUsers,
    isLoading,
    registerUser,
    updateUserData,
    deleteUserData,
    success,
    error,
  };
}
