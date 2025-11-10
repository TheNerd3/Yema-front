import { Suspense } from "react";
import DetailAlumnosPageClient from "../AlumnosDetailClientView";
import { getAlumnoById } from "@/services/apiAlumno";

export default async function AlumnoDetailPage({ params }: { params: { id: string } | Promise<{ id: string }> }) {
  const { id } = (await params) as { id: string };
  // fetch student on the server
  const student = await getAlumnoById(id).catch((e) => {
    console.error("Failed to fetch student", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DetailAlumnosPageClient student={student} />
    </Suspense>
  );
}
