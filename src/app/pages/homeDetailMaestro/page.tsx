import { Suspense } from "react";
import HomeDetailMaestroPageClient from "./HomeDetailMaestroClientView";
// import { fetchVacancies, fetchCollaborators } from "@/services/api";
export default async function homeDetailMaestroPage() {
//   const resultVacancies = (await fetchVacancies()) || [];
//   const resultCollaborator = (await fetchCollaborators()) || [];
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeDetailMaestroPageClient
        // vacanciesProp={resultVacancies}
        // collaboratorProp={resultCollaborator}
      />
    </Suspense>
  );
}
