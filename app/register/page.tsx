import React from "react";
import type { Metadata } from "next";
import { RegisterView } from "@/features/auth/components/RegisterView";

export const metadata: Metadata = {
  title: "Create Account | CRUMÉA Luxury Artisan Bakery",
  description: "Join the CRUMÉA Parisian baking atelier.",
};

export default function RegisterPage(): React.ReactElement {
  return <RegisterView />;
}
