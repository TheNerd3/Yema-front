import { Suspense } from "react";
import DetailMaestroPageClient from "../MaestroEditClientView";
import { getTeacherById } from "@/services/apiMaestro";

export default async function MaestroEditPage({ params }: { params: { id: string } }) {
  const { id } = params;
  // fetch teacher on the server
  const teacher = await getTeacherById(id).catch((e) => {
    console.error("Failed to fetch teacher", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DetailMaestroPageClient teacher={teacher} />
    </Suspense>
  );
}
