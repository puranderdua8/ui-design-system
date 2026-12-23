import Link from "next/link";
import { Letters } from "../letters";

const Page = () => (
  <main className="px-4 py-16">
    <h1>Probe</h1>
    <Letters />
    <Link href="/">Home</Link>
  </main>
);

export default Page;
