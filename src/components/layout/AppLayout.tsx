import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex relative">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64 relative z-10">
        <Header />
        <main className="flex-1 p-6 overflow-auto relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
