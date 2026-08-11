export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse flex space-x-4 bg-white p-6 rounded-2xl border border-primary-50 shadow-sm">
      <div className="rounded-full bg-primary-100 h-12 w-12 flex-shrink-0"></div>
      <div className="flex-1 space-y-6 py-1">
        <div className="h-3 bg-primary-50 rounded-full w-3/4"></div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-4">
            <div className="h-2.5 bg-primary-50 rounded-full col-span-2"></div>
            <div className="h-2.5 bg-primary-50 rounded-full col-span-1"></div>
          </div>
          <div className="h-2.5 bg-primary-50 rounded-full w-1/2"></div>
        </div>
      </div>
    </div>
  );
}
