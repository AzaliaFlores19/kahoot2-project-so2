"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/hooks/use-session";

/** Protege las vistas del docente: sin sesión redirige al login. */
export default function TeacherPrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !session) router.replace("/docente/login");
  }, [loading, session, router]);

  if (loading) return <Spinner label="Verificando sesión..." />;
  if (!session) return null;

  return <>{children}</>;
}
