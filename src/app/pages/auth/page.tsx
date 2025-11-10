import { Suspense } from "react";
import AuthPageClient from "./authClientView";
// import { fetchVacancies, fetchCollaborators } from "@/services/api";
export default async function HomePage() {
//   const resultVacancies = (await fetchVacancies()) || [];
//   const resultCollaborator = (await fetchCollaborators()) || [];
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthPageClient
       
      />
    </Suspense>
  );
}
