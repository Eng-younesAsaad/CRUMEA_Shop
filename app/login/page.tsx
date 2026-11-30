import React from "react";
import type { Metadata } from "next";
import { LoginView } from "@/features/auth/components/LoginView";

export const metadata: Metadata = {
  title: "Sign In | CRUMÉA Luxury Artisan Bakery",
  description: "Sign in to your CRUMÉA account to view and manage your orders.",
};

export default function LoginPage(): React.ReactElement {
  return <LoginView />;
}
