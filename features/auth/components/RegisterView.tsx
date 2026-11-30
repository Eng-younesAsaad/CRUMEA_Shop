"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "../AuthProvider";
import { registerSchema, type RegisterFormData } from "../auth.schema";

export function RegisterView(): React.ReactElement {
  const router = useRouter();
  const { register: registerAccount } = useAuth();
  const { success, error: showError } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  async function onSubmit(data: RegisterFormData): Promise<void> {
    try {
      const user = await registerAccount(data);
      success(`Bienvenue, ${user.fullName}! Your account is ready.`);
      router.push("/orders");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to create account right now. Please try again.";
      showError(message);
    }
  }

  return (
    <section className="min-h-[75vh] flex items-center justify-center py-12 px-4 bg-background">
      <Card className="w-full max-w-md border-gold/30 shadow-warm-lg">
        <CardHeader className="space-y-2 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            JOIN THE ATELIER
          </p>
          <CardTitle className="font-serif text-3xl text-foreground">
            Create Your Account
          </CardTitle>
          <CardDescription>
            Enjoy faster checkout and track your fresh Parisian pastry
            deliveries.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="register-fullName">Full Name</Label>
              <Input
                id="register-fullName"
                type="text"
                placeholder="Eleanor Beauchamp"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
              />
              {errors.fullName && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.fullName.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="register-email">Email Address</Label>
              <Input
                id="register-email"
                type="email"
                placeholder="eleanor@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="register-password">Password</Label>
              <Input
                id="register-password"
                type="password"
                placeholder="At least 8 chars, upper, lower & number"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full mt-2 font-bold uppercase tracking-wider text-xs"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              <span>
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </span>
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-border/50 pt-4">
          <p className="text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-gold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </section>
  );
}
