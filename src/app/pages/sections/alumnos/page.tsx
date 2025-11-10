import { Suspense } from "react";
import AlumnosPageClient from "./alumnosClientView";
export default async function AlumnosPage() {
    //   const resultVacancies = (await fetchVacancies()) || [];
    //   const resultCollaborator = (await fetchCollaborators()) || [];
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AlumnosPageClient />
        </Suspense>
    );
}

