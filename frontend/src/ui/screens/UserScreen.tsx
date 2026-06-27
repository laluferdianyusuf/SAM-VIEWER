import { useEffect, useState } from "react";
import { useUserData } from "@/hooks/useUserHooks";
import { CustomInput } from "../components/CustomInput";
import { CustomButton } from "../components/CustomButton";
import { CustomDropdown } from "../components/CustomDropdown";
import { CustomTableHeader } from "../components/CustomTableHeader";
import { CustomTableBody } from "../components/CustomTableBody";
import { CustomLoading } from "../components/CustomLoading";
import { CustomAlert } from "../components/CustomAlert";
import { AlertCircleIcon, CheckCircle2 } from "lucide-react";
import { CustomModalDialog } from "../components/CustomModalDialog";

export const UserScreen = () => {
  const {
    allUsers,
    validateAllUsers,
    registerUser,
    updateUserData,
    deleteUserData,
    error,
    success,
  } = useUserData({});
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [credential, setCredential] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);

  const handleSubmit = async () => {
    if (!username || !credential) return;
    if (selectedUserId) {
      await updateUserData({
        id: selectedUserId,
        username,
        password: password || undefined,
        credential,
      });
    } else {
      if (!password) return;
      await registerUser({ username, password, credential });
    }

    await refreshData();
  };

  const handleDelete = async () => {
    if (!selectedUserId) return;
    await deleteUserData(selectedUserId);
    await refreshData();
  };

  const handleClear = () => {
    setSelectedUserId(null);
    setUsername("");
    setPassword("");
    setCredential("");
  };

  const refreshData = async () => {
    handleClear();
    await validateAllUsers();
  };

  const handleSelectRow = (user: any) => {
    setSelectedUserId(user.userId);
    setUsername(user.username);
    setPassword("");
    setCredential(user.credential);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      setInitialLoading(true);
      try {
        await validateAllUsers();
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchUsers();
  }, [validateAllUsers]);

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh] w-full">
        <CustomLoading />
      </div>
    );
  }

  return (
    <>
      {success && (
        <CustomAlert
          title={success}
          icon={<CheckCircle2 className="text-green-500 h-5 w-5" />}
        />
      )}
      {error && (
        <CustomAlert
          title={error}
          icon={<AlertCircleIcon className="text-red-500 h-5 w-5" />}
          variant="destructive"
        />
      )}
      <div className="flex gap-4 p-6 pt-0 max-w-4xl mx-auto self-start items-start">
        <div className="border p-4 w-[250px] space-y-3 self-start">
          <div className="font-semibold border px-2 py-1 text-center text-sm bg-gray-100">
            {selectedUserId ? "Update User" : "Register New User"}
          </div>

          <div className="space-y-2 text-sm">
            <CustomInput
              placeholder="Username"
              value={username}
              onChange={(val) => setUsername(val as string)}
            />
            <CustomInput
              type="password"
              placeholder="Password"
              value={password}
              onChange={(val) => setPassword(val as string)}
            />
            <CustomDropdown
              value={credential}
              onChange={(val) => setCredential(val)}
              label="Credentials"
              placeholder="Credentials"
              itemValue={[
                { value: "Admin", text: "Admin" },
                { value: "Operator", text: "Operator" },
                { value: "Superadmin", text: "Superadmin" },
              ]}
            />
          </div>

          <div className="flex justify-between gap-2 mt-4">
            <CustomButton
              text={selectedUserId ? "Update" : "Save"}
              variant="outline"
              onClick={handleSubmit}
            />
            <CustomButton
              text="Clear"
              variant="outline"
              onClick={handleClear}
            />

            <CustomModalDialog
              title="Are you absolutely sure?"
              cancelLabel="Cancel"
              description="This action cannot be undone. This will permanently delete your account and remove your data from our servers"
              onConfirm={handleDelete}
              trigger={
                <CustomButton
                  disabled={!selectedUserId}
                  text="Delete"
                  variant="outline"
                />
              }
            />
          </div>
        </div>

        <div className="flex-1 p-4 max-h-72 overflow-y-auto border">
          <table className="w-full text-sm text-left bg-white border">
            <CustomTableHeader headers={["No", "User Name", "Privilege"]} />
            <CustomTableBody
              data={allUsers ?? []}
              selectedId={selectedUserId}
              idKey="userId"
              columns={["id", "username", "credential"]}
              onRowClick={handleSelectRow}
            />
          </table>
        </div>
      </div>
    </>
  );
};
