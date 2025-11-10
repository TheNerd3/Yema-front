import { Suspense } from "react";
import MPClientView from "./mpClientView";
export default async function MPPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MPClientView
       
      />
    </Suspense>
  );
}
