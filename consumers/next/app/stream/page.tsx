import { Suspense } from "react";
import { connection } from "next/server";
import { Letters } from "../letters";

// Arrives after the shell, so it is streamed.
const Late = async () => {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 500));
  return <Letters />;
};

const Page = () => (
  <main className="px-4 py-16">
    <h1>Streamed</h1>
    <Suspense fallback={<p>Loading</p>}>
      <Late />
    </Suspense>
  </main>
);

export default Page;
