import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-2xl bg-amber-50 text-4xl">
          🔍
        </div>

        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-amber-600">
          Error 404
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Page not found
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-500">
          Oops! We couldn't find the page you're looking for.
          It may have been moved, deleted, or the link might be incorrect.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-[#A6192E] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#861323]"
        >
          Back to Home
        </Link>

        <p className="mt-8 text-xs text-slate-400">
          CampusConnect · Lost something? Find it here.
        </p>
      </div>
    </div>
  );
}

export default NotFoundPage;