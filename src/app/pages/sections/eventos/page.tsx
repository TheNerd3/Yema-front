import { Suspense } from "react";
import EventosPageClient from "./eventosClientView";
export default async function EventosPage() {
    //   const resultVacancies = (await fetchVacancies()) || [];
    //   const resultCollaborator = (await fetchCollaborators()) || [];
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EventosPageClient />
        </Suspense>
    );
}

