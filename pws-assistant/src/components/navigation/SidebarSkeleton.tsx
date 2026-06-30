import Skeleton from "../primitives/Skeleton";

export default function SidebarSkeleton() {
  return (
    <div className="space-y-8 px-4 py-6">
      <Skeleton className="h-11 w-40 rounded-xl" />

      <div className="space-y-3">
        <Skeleton className="h-3 w-20" />

        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>

      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />

        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}