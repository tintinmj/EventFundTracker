import Header from "@/components/header";
import DonationForm from "@/components/donation-form";
import RecentDonations from "@/components/recent-donations";
import ContributionHistory from "@/components/contribution-history";
import { useState } from "react";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDonationSubmit = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="bg-background font-sans antialiased min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2">
            <DonationForm onSuccess={handleDonationSubmit} />
          </div>
          <div className="space-y-6">
            <RecentDonations key={`recent-${refreshKey}`} />
          </div>
        </div>
        <div className="mt-8">
          <ContributionHistory key={`history-${refreshKey}`} />
        </div>
      </main>
    </div>
  );
}
