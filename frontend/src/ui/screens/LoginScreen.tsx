import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { getErrorMessage } from "@/utils/helpers";
import { loginSchema, type LoginSchemaType } from "@/validations/loginScheme";
import { zodResolver } from "@hookform/resolvers/zod";
import { Activity } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { CustomButton } from "../components/CustomButton";
import { CustomDropdown } from "../components/CustomDropdown";
import { CustomInput } from "../components/CustomInput";

export function LoginScreen() {
  const { loginUser, isLoading } = useAuth();
  const [error, setError] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const handleLogin = async (data: LoginSchemaType) => {
    setError("");

    try {
      await loginUser(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Login gagal"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-surface-900 via-brand-900 to-surface-800">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
      </div>

      <div>
        <Card className="relative w-full max-w-[400px] border-0 shadow-2xl shadow-black/20 rounded-2xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700" />
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Activity className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold text-surface-900 tracking-tight">
                SAM Amman
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in to access the monitoring dashboard
              </p>
            </div>

            <form
              onSubmit={handleSubmit(handleLogin)}
              className="flex flex-col gap-4"
            >
              <Controller
                control={control}
                name="username"
                render={({ field }) => (
                  <CustomInput
                    label="Username"
                    placeholder="Enter username"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.username && (
                <p className="text-destructive text-xs -mt-2">
                  {errors.username.message}
                </p>
              )}

              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <CustomInput
                    label="Password"
                    type="password"
                    placeholder="Enter password"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.password && (
                <p className="text-destructive text-xs -mt-2">
                  {errors.password.message}
                </p>
              )}

              <Controller
                control={control}
                name="credential"
                render={({ field }) => (
                  <CustomDropdown
                    value={field.value || ""}
                    onChange={field.onChange}
                    label="Role"
                    placeholder="Select role"
                    itemValue={[
                      { value: "Admin", text: "Admin" },
                      { value: "Operator", text: "Operator" },
                      { value: "Superadmin", text: "Superadmin" },
                    ]}
                  />
                )}
              />
              {errors.credential && (
                <p className="text-destructive text-xs -mt-2">
                  {errors.credential.message}
                </p>
              )}

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-red-700 text-xs text-center">
                  {error}
                </div>
              )}

              <CustomButton
                variant="default"
                type="submit"
                text={isLoading ? "Signing in..." : "Sign In"}
                disabled={isLoading}
                className="w-full h-10 mt-1"
              />
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-xs text-slate-400 mt-6">
          Speed monitoring & device management platform
        </p>
      </div>
    </div>
  );
}
