// Grey placeholders in the shape of the page that is loading (instead of a spinner).
const Bar = ({ className = "" }) => <div className={`rounded-full bg-stone-200/80 ${className}`} />;
const Box = ({ className = "" }) => <div className={`rounded-3xl bg-stone-200/80 ${className}`} />;

function Shell({ children, className = "" }) {
  return (
    <div aria-hidden="true" className={`animate-pulse w-full mx-auto px-4 pt-28 sm:pt-32 pb-20 ${className}`}>
      {children}
    </div>
  );
}

/** Product / card detail: big image on the left, text and button on the right. */
export function ProductSkeleton() {
  return (
    <Shell className="max-w-7xl sm:px-6">
      <Bar className="h-3 w-48 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        <div className="space-y-4">
          <Box className="aspect-square" />
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => <Box key={i} className="aspect-square rounded-2xl" />)}
          </div>
        </div>
        <div>
          <Bar className="h-10 w-4/5" />
          <Bar className="h-10 w-3/5 mt-3" />
          <Bar className="h-4 w-full mt-6" />
          <Bar className="h-4 w-2/3 mt-2" />
          <Bar className="h-8 w-40 mt-8" />
          <div className="flex gap-4 mt-8">
            <Bar className="h-12 w-32" />
            <Bar className="h-12 flex-1" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => <Bar key={i} className="h-3 w-3/4 mt-5" />)}
        </div>
      </div>
    </Shell>
  );
}

/** Shop pages: centered title and a grid of product cards. */
export function GridSkeleton({ count = 6 }) {
  return (
    <Shell className="max-w-7xl">
      <div className="flex flex-col items-center mb-12">
        <Bar className="h-3 w-24" />
        <Bar className="h-10 w-72 max-w-full mt-4" />
        <Bar className="h-4 w-96 max-w-full mt-4" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="rounded-3xl ring-1 ring-stone-200/70 overflow-hidden">
            <div className="aspect-square bg-stone-200/80" />
            <div className="px-5 py-4">
              <Bar className="h-5 w-3/4" />
              <Bar className="h-4 w-1/3 mt-3" />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/** Text pages (about, delivery, contact) and the cart/checkout. */
export function TextSkeleton() {
  return (
    <Shell className="max-w-3xl">
      <Bar className="h-10 w-64 max-w-full mx-auto mb-10" />
      {[0, 1, 2].map((p) => (
        <div key={p} className="mb-8 space-y-2">
          <Bar className="h-4 w-full" />
          <Bar className="h-4 w-11/12" />
          <Bar className="h-4 w-4/5" />
        </div>
      ))}
      <Box className="h-40" />
    </Shell>
  );
}
