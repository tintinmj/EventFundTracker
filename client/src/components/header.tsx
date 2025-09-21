import { HandCoins, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const currentYear = new Date().getFullYear();

  return (
    <header className="bg-card shadow-sm border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <HandCoins className="text-primary-foreground text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Event Donation Tracker</h1>
              <p className="text-sm text-muted-foreground">Manage contributions and track donations</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Current Year</p>
              <p className="text-lg font-semibold text-foreground">{currentYear}</p>
            </div>
            <Button variant="ghost" size="icon" className="p-2 text-muted-foreground hover:text-foreground">
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
