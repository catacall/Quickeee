export default function ProductGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading products"
      role="status"
    >
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
        >
          <div className="aspect-4/5 w-full animate-pulse bg-neutral-200/80" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-neutral-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-neutral-200" />
            <div className="mt-3 h-11 w-full animate-pulse rounded-xl bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
