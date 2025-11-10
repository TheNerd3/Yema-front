import { Suspense } from "react";
import EditAlumnosPageClient from "../AlumnosEditClientView";
import { getAlumnoById } from "@/services/apiAlumno";

export default async function AlumnoEditPage({ params }: { params: { id: string } }) {
  const { id } = params;
  // fetch student on the server
  const student = await getAlumnoById(id).catch((e) => {
    console.error("Failed to fetch student", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditAlumnosPageClient student={student} />
    </Suspense>
  );
}
