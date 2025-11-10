import { Suspense } from "react";
import FotosPageClient from "./fotosClientView";
export default async function FotosPage() {
    //   const resultVacancies = (await fetchVacancies()) || [];
    //   const resultCollaborator = (await fetchCollaborators()) || [];
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <FotosPageClient />
        </Suspense>
    );
}

