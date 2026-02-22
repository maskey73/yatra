import { DashboardSkeleton } from '@/components/ui/skeleton-cards';

export default function UserLoading() {
  return (
    <div className="p-6">
      <DashboardSkeleton />
    </div>
  );
}
