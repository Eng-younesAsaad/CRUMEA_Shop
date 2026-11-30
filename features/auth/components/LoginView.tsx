"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "../AuthProvider";
import { loginSchema, type LoginFormData } from "../auth.schema";

function resolveSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/orders";
  }
  return rawNext;
}

function LoginFormContent(): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { success, error: showError } = useToast();
  const nextPath = resolveSafeNextPath(searchParams.get("next"));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: LoginFormData): Promise<void> {
    try {
      const user = await login(data);
      success(`Welcome back, ${user.fullName}!`);
      router.push(nextPath);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to sign in right now. Please try again.";
      showError(message);
    }
  }

  return (
    <Card className="w-full max-w-md border-gold/30 shadow-warm-lg">
      <CardHeader className="space-y-2 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          ATELIER MEMBER ACCESS
        </p>
        <CardTitle className="font-serif text-3xl text-foreground">
          Sign In to CRUMÉA
        </CardTitle>
        <CardDescription>
          Enter your credentials to view your artisan pastry orders.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email Address</Label>
            <Input
              id="login-email"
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
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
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
            <KeyRound className="w-4 h-4 mr-2" />
            <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border/50 pt-4">
        <p className="text-xs text-muted-foreground">
          New to CRUMÉA?{" "}
          <Link
            href="/register"
            className="font-semibold text-gold hover:underline"
          >
            Create an Account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export function LoginView(): React.ReactElement {
  return (
    <section className="min-h-[75vh] flex items-center justify-center py-12 px-4 bg-background">
      <Suspense
        fallback={<Skeleton className="h-96 w-full max-w-md rounded-2xl" />}
      >
        <LoginFormContent />
      </Suspense>
    </section>
  );
}
