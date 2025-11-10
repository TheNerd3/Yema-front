import { Suspense } from "react";
import HomeDetailTallerPageClient from "./HomeDetailTallerClientView";
// import { fetchVacancies, fetchCollaborators } from "@/services/api";
export default async function homeDetailTallerPage() {
//   const resultVacancies = (await fetchVacancies()) || [];
//   const resultCollaborator = (await fetchCollaborators()) || [];
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeDetailTallerPageClient
        // vacanciesProp={resultVacancies}
        // collaboratorProp={resultCollaborator}
      />
    </Suspense>
  );
}
