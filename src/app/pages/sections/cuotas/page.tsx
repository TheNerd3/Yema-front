import { Suspense } from "react";
import CuotasClientView from "./cuotasClientView";
export default async function AdminPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CuotasClientView
       
      />
    </Suspense>
  );
}
