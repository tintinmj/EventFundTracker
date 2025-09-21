import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function RecentDonations() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats/today'],
  });

  const { data: recentData, isLoading: recentLoading } = useQuery({
    queryKey: ['/api/contributions/recent'],
  });

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <Card className="shadow-sm border border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Today's Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              {statsLoading ? (
                <Skeleton className="h-8 w-12 mx-auto mb-2" />
              ) : (
                <p className="text-2xl font-bold text-primary" data-testid="text-today-count">
                  {(statsData as any)?.count || 0}
                </p>
              )}
              <p className="text-sm text-muted-foreground">Donations</p>
            </div>
            <div className="text-center">
              {statsLoading ? (
                <Skeleton className="h-8 w-20 mx-auto mb-2" />
              ) : (
                <p className="text-2xl font-bold text-success" data-testid="text-today-amount">
                  ₹{(statsData as any)?.amount || '0.00'}
                </p>
              )}
              <p className="text-sm text-muted-foreground">Total Amount</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Donations */}
      <Card className="shadow-sm border border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Donations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                  <div>
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <div className="text-right">
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))
            ) : recentData && (recentData as any[]).length > 0 ? (
              (recentData as any[]).map((donation: any, index: number) => (
                <div key={donation.id} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg" data-testid={`card-recent-${index}`}>
                  <div>
                    <p className="font-medium text-foreground">{donation.contributor.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(donation.date), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-success">₹{donation.amount}</p>
                    <p className="text-xs text-muted-foreground">{donation.billNumber}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No recent donations found</p>
              </div>
            )}
          </div>
          {recentData && (recentData as any[]).length > 0 && (
            <Button variant="ghost" className="w-full mt-4" data-testid="button-view-all">
              View All Donations
            </Button>
          ) as React.ReactNode}
        </CardContent>
      </Card>
    </div>
  );
}
