import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <p className="text-6xl font-extrabold text-blue-700">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-slate-500 max-w-sm">
          The page you're looking for doesn't exist, or the property may have
          been removed.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className="btn-primary">
            Go Home
          </Link>
          <Link href="/properties" className="btn-secondary">
            Browse Properties
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
