export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f23] text-white">
      <div className="flex items-center gap-6">
        <h1 className="text-4xl font-bold">404</h1>

        <div className="h-10 w-px bg-gray-600" />

        <p className="text-gray-300">
          This page could not be found.
        </p>
      </div>
    </div>
  );
}