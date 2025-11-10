import { Suspense } from "react";
import DetailMaestroPageClient from "../MaestroDetailClientView";
import { getTeacherById } from "@/services/apiMaestro";

export default async function MaestroDetailPage({ params }: { params: { id: string } | Promise<{ id: string }> }) {
  const { id } = (await params) as { id: string };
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
