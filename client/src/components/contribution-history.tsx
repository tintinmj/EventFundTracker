import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Filter, User, ChevronDown } from "lucide-react";
import { format } from "date-fns";

export default function ContributionHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");

  const { data: contributors, isLoading } = useQuery({
    queryKey: ['/api/contributors', searchQuery],
    queryFn: async () => {
      const url = searchQuery ? `/api/contributors?search=${encodeURIComponent(searchQuery)}` : '/api/contributors';
      const response = await fetch(url);
      return response.json();
    },
  });

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const getIconColor = (index: number) => {
    const colors = ['text-primary', 'text-success', 'text-foreground'];
    return colors[index % colors.length];
  };

  const getIconBgColor = (index: number) => {
    const colors = ['bg-primary/10', 'bg-success/10', 'bg-accent/50'];
    return colors[index % colors.length];
  };

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Contribution History</h2>
          <p className="text-muted-foreground">Last 3 years donation records by contributor</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" data-testid="button-export">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" data-testid="button-filter">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="shadow-sm border border-border mb-6">
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search by name or phone number..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                data-testid="input-search"
                className="w-full"
              />
            </div>
            <Select value={yearFilter} onValueChange={setYearFilter} data-testid="select-year">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={locationFilter} onValueChange={setLocationFilter} data-testid="select-location">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="mumbai">Mumbai</SelectItem>
                <SelectItem value="delhi">Delhi</SelectItem>
                <SelectItem value="bangalore">Bangalore</SelectItem>
                <SelectItem value="pune">Pune</SelectItem>
                <SelectItem value="chennai">Chennai</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contribution History Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="shadow-sm border border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-28 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="w-12 h-12 rounded-full" />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-8 w-full" />
                    ))}
                  </div>
                  <Skeleton className="h-4 w-32" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : contributors && contributors.length > 0 ? (
          contributors.map((contributor: any, index: number) => (
            <Card key={contributor.id} className="shadow-sm border border-border" data-testid={`card-contributor-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-foreground text-lg">{contributor.name}</h3>
                    <p className="text-sm text-muted-foreground">+91 {contributor.phoneNumber}</p>
                    <p className="text-xs text-muted-foreground">{contributor.address}</p>
                  </div>
                  <div className={`w-12 h-12 ${getIconBgColor(index)} rounded-full flex items-center justify-center`}>
                    <User className={`${getIconColor(index)}`} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Contributions</span>
                    <span className="font-semibold text-foreground">₹{contributor.totalAmount || '0.00'}</span>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-foreground">Last 3 Years</h4>
                    <div className="space-y-2">
                      {years.map((year) => (
                        <div key={year} className="flex justify-between items-center p-2 bg-accent/30 rounded">
                          <span className="text-sm text-foreground">{year}</span>
                          <span className="text-sm font-medium text-success">
                            ₹{contributor.yearlyAmounts?.[year] || '0.00'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Last donation: {contributor.lastDonationDate 
                        ? format(new Date(contributor.lastDonationDate), 'MMMM dd, yyyy')
                        : 'Never'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">No contributors found</p>
            {searchQuery && (
              <p className="text-sm text-muted-foreground mt-2">
                Try adjusting your search terms
              </p>
            )}
          </div>
        )}
      </div>

      {/* Load More Button */}
      {contributors && contributors.length > 0 && (
        <div className="flex justify-center mt-8">
          <Button variant="outline" data-testid="button-load-more">
            <ChevronDown className="mr-2 h-4 w-4" />
            Load More Contributors
          </Button>
        </div>
      )}
    </div>
  );
}
