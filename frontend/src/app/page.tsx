import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { StudentRoomPage } from "@/components/student/student-room-page";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner label="Cargando..." />
        </div>
      }
    >
      <StudentRoomPage />
    </Suspense>
  );
}
