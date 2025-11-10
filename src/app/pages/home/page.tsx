import { Suspense } from "react";
import HomePageClient from "./HomeClientView";
// import { fetchVacancies, fetchCollaborators } from "@/services/api";
export default async function HomePage() {
//   const resultVacancies = (await fetchVacancies()) || [];
//   const resultCollaborator = (await fetchCollaborators()) || [];
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomePageClient
        // vacanciesProp={resultVacancies}
        // collaboratorProp={resultCollaborator}
      />
    </Suspense>
  );
}
