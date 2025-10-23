import { ClientPage } from './client-page';
import AppHeader from '@/components/app-header';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <AppHeader />
      <main className="flex-grow">
        <ClientPage />
      </main>
    </div>
  );
}
