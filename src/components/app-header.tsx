import { Drone } from 'lucide-react';

export default function AppHeader() {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <Drone className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-foreground">
              DroneMapper Pro
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
}
