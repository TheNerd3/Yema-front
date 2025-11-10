import { Suspense } from "react";
import DetailMaestroPageClient from "../EventoEditClientView";
import { getEventById } from "@/services/apiEventos";

export default async function EventoEditPage({ params }: { params: { id: string } }) {
  const { id } = params;
  // fetch evento on the server
  const evento = await getEventById(id).catch((e) => {
    console.error("Failed to fetch evento", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DetailMaestroPageClient evento={evento} />
    </Suspense>
  );
}
