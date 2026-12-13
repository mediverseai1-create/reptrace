import Link from "next/link";
export default function NotFound() {
  return <main className="px-5 py-32 text-center"><h1 className="h2">That page does not exist.</h1><Link href="/" className="btn-primary mt-8">Back home</Link></main>;
}
