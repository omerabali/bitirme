import { Suspense } from "react";
import Client from "./Client";

export default function BasvuruDetayPage() {
  return (
    <Suspense fallback={null}>
      <Client />
    </Suspense>
  );
}
