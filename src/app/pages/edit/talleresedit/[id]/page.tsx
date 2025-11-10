import { Suspense } from "react";
import EditTallerPageClient from "../TalleresEditClientView";
import { getTallerById } from "@/services/apiTaller";

export default async function TallerEditPage({ params }: { params: { id: string } }) {
  const { id } = params;
  // fetch student on the server
  const talller = await getTallerById(id).catch((e) => {
    console.error("Failed to fetch student", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditTallerPageClient taller={talller} />
    </Suspense>
  );
}
