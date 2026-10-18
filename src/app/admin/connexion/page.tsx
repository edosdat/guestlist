import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main id="contenu" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-[var(--gutter)] py-16">
      <Link href="/" className="font-display-black text-xl">
        The Guest List
      </Link>
      <h1 className="font-display-black mt-10 text-6xl">Admin</h1>
      <p className="mt-3 mb-10 text-cream-dim">Réservé aux membres du groupe.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
