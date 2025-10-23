import { ClientPage } from './client-page';
import { APIProvider } from '@vis.gl/react-google-maps';
import AppHeader from '@/components/app-header';

export default function Home() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <AppHeader />
      <main className="flex-grow">
        {apiKey ? (
          <APIProvider apiKey={apiKey}>
            <ClientPage />
          </APIProvider>
        ) : (
          <div className="container mx-auto p-4 md:p-8 text-center">
            <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-md">
              <h2 className="font-headline text-lg font-bold">Configuration Error</h2>
              <p>Google Maps API key is missing. Please add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to your environment variables.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
