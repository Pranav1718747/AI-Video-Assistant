import { MainLayout } from "@/components/layout/MainLayout";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { RecentSessions } from "@/components/dashboard/RecentSessions";

export function Dashboard() {
  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto">
        <HeroSection />
        <RecentSessions />
      </div>
    </MainLayout>
  );
}
