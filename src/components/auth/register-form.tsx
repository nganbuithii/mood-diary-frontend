"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";

import { Field, FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { PasswordField } from "@/components/auth/password-input";
import { AuthCard } from "@/components/auth/auth-card";
import { useLogin } from "@/features/auth/hooks/use-login";
import { useRegister } from "@/features/auth/hooks/use-register";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/register.schema";
import { ApiError, getErrorMessage } from "@/lib/api/http-error";
import { HTTP_STATUS } from "@/lib/api/http-status";

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    reValidateMode: "onBlur",
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const isSubmitting = registerMutation.isPending || loginMutation.isPending;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerMutation.mutateAsync({
        displayName: values.displayName,
        email: values.email,
        password: values.password,
      });
      try {
        await loginMutation.mutateAsync({ email: values.email, password: values.password });
        router.replace("/welcome");
      } catch {
        toast.success("Your diary is ready. Please log in ♡");
        router.push("/login");
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === HTTP_STATUS.CONFLICT) {
        setError("email", { message: error.message });
        return;
      }

      setError("root", {
        message: getErrorMessage(error, "Something went wrong. Please try again."),
      });
    }
  });

  return (
    <AuthCard
      title="Create your account"
      description="A quiet place for the days you want to remember."
      className="max-w-none"
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <TextField
            id="displayName"
            label="Display name"
            icon={<User />}
            type="text"
            placeholder="Jane Doe"
            autoComplete="name"
            disabled={isSubmitting}
            error={errors.displayName}
            {...register("displayName")}
          />

          <TextField
            id="email"
            label="Email"
            icon={<Mail />}
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isSubmitting}
            error={errors.email}
            {...register("email")}
          />

          <PasswordField
            id="password"
            label="Password"
            icon={<Lock />}
            placeholder="Enter your password"
            autoComplete="new-password"
            disabled={isSubmitting}
            error={errors.password}
            {...register("password")}
          />

          <PasswordField
            id="confirm-password"
            label="Confirm password"
            icon={<Lock />}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            disabled={isSubmitting}
            error={errors.confirmPassword}
            {...register("confirmPassword")}
          />

          <FieldError errors={[errors.root]} />

          <Field>
            <SubmitButton isPending={isSubmitting} pendingLabel="Creating account...">
              Create account
            </SubmitButton>
            <FieldDescription className="text-center text-xs">
              By creating an account you agree to our <Link href="/terms">Terms</Link> and{" "}
              <Link href="/privacy">Privacy</Link>.
            </FieldDescription>
            <FieldDescription className="text-center">
              Already have an account?{" "}
              <Link href="/login">Log in</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
