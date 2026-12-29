import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <Skeleton className="h-9 w-44" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
