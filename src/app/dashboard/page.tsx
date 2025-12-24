import { cameras, regions, highways } from '@/lib/data';
import { DashboardClient } from '@/components/dashboard-client';

export default async function DashboardPage() {
  // In a real app, this would be an API call.
  const allCameras = cameras;

  return <DashboardClient cameras={allCameras} regions={regions} highways={highways} />;
}
