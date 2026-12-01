"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { BrandPanel } from "@/components/auth/brand-panel";
import { TeacherAuthForm } from "@/components/auth/teacher-auth-form";
import { LogoLink } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useSession } from "@/lib/hooks/use-session";

export default function TeacherLoginPage() {
  const router = useRouter();
  const { session, loading } = useSession();

  useEffect(() => {
    if (!loading && session) router.replace("/docente");
  }, [loading, session, router]);

  return (
    <div className="flex min-h-screen flex-col border-t-4 border-accent-fill">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-6">
          <LogoLink href="/" size="md" />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-4xl">
          <div className="grid overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-[0.9fr_1.1fr]">
            <BrandPanel />
            <TeacherAuthForm />
          </div>

          <Link href="/" className="btn-ghost mt-4">
            <ArrowLeft size={15} aria-hidden /> Volver al inicio
          </Link>
        </div>
      </main>
    </div>
  );
}
