import { Suspense } from "react";
import ParentsTallerPageClient from "./parentsTallerClientView";
// import { fetchVacancies, fetchCollaborators } from "@/services/api";
export default async function parentsTallerPage() {
//   const resultVacancies = (await fetchVacancies()) || [];
//   const resultCollaborator = (await fetchCollaborators()) || [];
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ParentsTallerPageClient
        // vacanciesProp={resultVacancies}
        // collaboratorProp={resultCollaborator}
      />
    </Suspense>
  );
}
