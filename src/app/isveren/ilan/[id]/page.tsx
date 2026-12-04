import { Suspense } from "react";
import Client from "./Client";

// useParams() çalışma anında belli olur; Next.js 16'da istemci bileşeni Suspense içinde olmalı.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <Client />
    </Suspense>
  );
}
