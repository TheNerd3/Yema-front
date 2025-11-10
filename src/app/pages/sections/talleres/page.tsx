import { Suspense } from "react";
import TalleresPageClient from "./talleresClientView";
export default async function TalleresPage() {
    //   const resultVacancies = (await fetchVacancies()) || [];
    //   const resultCollaborator = (await fetchCollaborators()) || [];
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <TalleresPageClient />
        </Suspense>
    );
}

