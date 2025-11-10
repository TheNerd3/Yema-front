import { Suspense } from "react";
import AdminClientView from "./roleadminClientView";
export default async function AdminPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdminClientView
       
      />
    </Suspense>
  );
}
