export default function ExploreLoading() {
  return (
    <div role="status" aria-label="Loading colleges" className="mx-auto max-w-[1040px] px-5 pt-5 md:pt-10">
      <div aria-hidden="true">
        <span className="skeleton h-9 w-56 max-w-full" />
        <span className="skeleton mt-7 h-12 w-full" />
        <span className="skeleton my-3 h-9 w-80 max-w-full" />
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex min-h-24 items-center gap-4 border-b border-line-subtle md:min-h-20">
            <span className="skeleton size-12 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <span className="skeleton h-4 w-64 max-w-full" />
              <span className="skeleton h-3 w-28 max-w-full" />
            </div>
            <span className="skeleton hidden h-4 w-24 md:block" />
            <span className="skeleton size-10 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
