import { useState } from "react";
import {
  useUsers,
  useRegisterUser,
  useDeleteUser,
  isAdmin,
} from "@/hooks";
import type { User } from "@/types/types";
import { useDashboardUser } from "@/components/layout/DashboardLayout";
import { Loading } from "@/components/Loading";
import { PageHeader, DataTable, FormInput, FormSelect, Btn } from "@/components/ui";
import { Navigate } from "react-router-dom";
import { notify } from "@/lib/notify";

export function UsersPage() {
  const { user } = useDashboardUser();
  const { data: users, isLoading } = useUsers();
  const registerUser = useRegisterUser();
  const deleteUser = useDeleteUser();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [credential, setCredential] = useState("Operator");

  if (!isAdmin(user)) {
    return <Navigate to="/dashboard/home" replace />;
  }

  if (isLoading) return <Loading />;

  const credentialOptions = [
    { value: "Operator", label: "Operator" },
    { value: "Admin", label: "Admin" },
    ...(user.credential === "Superadmin"
      ? [{ value: "Superadmin", label: "Superadmin" }]
      : []),
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await registerUser.mutateAsync({ username, password, credential });
      setUsername("");
      setPassword("");
      notify.success("User registered successfully");
    } catch (err) {
      notify.error(err, "Failed to register user");
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="User Management"
        description="Kelola pengguna sistem"
      />

      <form onSubmit={handleRegister} className="filter-bar">
        <FormInput
          label="Username"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <FormInput
          label="Password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <FormSelect
          label="Role"
          value={credential}
          onChange={(e) => setCredential(e.target.value)}
          options={credentialOptions}
        />
        <Btn type="submit" loading={registerUser.isPending}>
          Add User
        </Btn>
      </form>

      <DataTable
        data={users ?? []}
        rowKey={(u) => u.userId ?? u.username ?? ""}
        columns={[
          {
            key: "username",
            header: "Username",
            render: (u) => (
              <span className="font-semibold text-surface-900">{u.username}</span>
            ),
          },
          {
            key: "credential",
            header: "Role",
            render: (u) => (
              <span className="badge-muted">{u.credential}</span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (u: User) =>
              u.userId !== user.userId ? (
                <button
                  type="button"
                  className="text-red-600 hover:text-red-700 text-xs font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                  disabled={deleteUser.isPending}
                  onClick={async () => {
                    if (!u.userId) return;
                    try {
                      await deleteUser.mutateAsync(u.userId);
                      notify.success("User deleted");
                    } catch (err) {
                      notify.error(err, "Failed to delete user");
                    }
                  }}
                >
                  Delete
                </button>
              ) : (
                "-"
              ),
          },
        ]}
      />
    </div>
  );
}
