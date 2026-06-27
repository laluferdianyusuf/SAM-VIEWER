import { ChangeEvent, FormEvent, useState } from "react";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import { InputField } from "../components";
import { PiCheckCircleFill, PiWarningFill } from "react-icons/pi";
import { useLogin } from "@/hooks";
import { getErrorMessage } from "@/api/client";
import { Btn } from "@/components/ui";

const credentialOptions = [
  { label: "Operator", value: "Operator" },
  { label: "Admin", value: "Admin" },
  { label: "Superadmin", value: "Superadmin" },
];

type CredentialOption = (typeof credentialOptions)[number];

export const Login = () => {
  const navigate = useNavigate();
  const login = useLogin();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [credential, setCredential] = useState<CredentialOption | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.name === "username") setUsername(e.target.value);
    if (e.target.name === "password") setPassword(e.target.value);
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (!credential?.value) {
      setError("Credential harus dipilih");
      return;
    }

    try {
      await login.mutateAsync({
        username,
        password,
        credential: credential.value,
      });
      setSuccess(`Logged in as ${username}`);
      navigate("/dashboard/home");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    }
  };

  const customStyles = {
    control: (provided: object, state: { isFocused: boolean }) => ({
      ...provided,
      border: state.isFocused
        ? "1px solid #14b8a6"
        : "1px solid #e2e8f0",
      borderRadius: "0.5rem",
      boxShadow: state.isFocused ? "0 0 0 3px rgb(20 184 166 / 0.15)" : "0 1px 2px rgb(15 23 42 / 0.04)",
      fontSize: "14px",
      minHeight: "42px",
      transition: "all 0.2s ease",
    }),
    menu: (provided: object) => ({
      ...provided,
      zIndex: 9999,
      borderRadius: "0.5rem",
    }),
    menuPortal: (provided: object) => ({
      ...provided,
      zIndex: 9999,
    }),
    option: (provided: object, state: { isSelected: boolean; isFocused: boolean }) => ({
      ...provided,
      fontSize: "14px",
      backgroundColor: state.isSelected
        ? "#0f766e"
        : state.isFocused
        ? "#f0fdfa"
        : undefined,
    }),
  };

  return (
    <>
      <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
        <InputField
          label="Username"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={handleChange}
          name="username"
          labelStyle="field-label"
        />
        <InputField
          label="Password"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={handleChange}
          name="password"
          labelStyle="field-label"
        />
        <div>
          <label className="field-label">Role</label>
          <Select
            placeholder="Select role"
            value={credential}
            onChange={setCredential}
            options={credentialOptions}
            styles={customStyles}
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-red-700 text-xs flex items-center gap-2">
            <PiWarningFill size={16} />
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-emerald-700 text-xs flex items-center gap-2">
            <PiCheckCircleFill size={16} />
            {success}
          </div>
        )}

        <Btn
          type="submit"
          className="w-full mt-1"
          loading={login.isPending}
        >
          Sign In
        </Btn>
      </form>
    </>
  );
};
