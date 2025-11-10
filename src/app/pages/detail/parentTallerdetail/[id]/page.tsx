import { Suspense } from "react";
import DetailTalleresPageClient from "../parentTallerdetail";
import { getTallerById} from "@/services/apiTaller";

export default async function TalleresDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  // fetch talleres on the server
  const talleres = await getTallerById(id).catch((e) => {
    console.error("Failed to fetch talleres", e);
    return null;
  });

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DetailTalleresPageClient talleres={talleres} />
    </Suspense>
  );
}
