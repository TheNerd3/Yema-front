import { Suspense } from "react";
import MaestroPageClient from "./maestrosClientView";
export default async function MaestroPage() {
    //   const resultVacancies = (await fetchVacancies()) || [];
    //   const resultCollaborator = (await fetchCollaborators()) || [];
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <MaestroPageClient />

        </Suspense>
    );
}
