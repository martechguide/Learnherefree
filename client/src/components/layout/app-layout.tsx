import React from 'react';
import { HeaderAds, SidebarAds, FooterAds } from '@/components/ads/ad-placements';
import { useAdSystem } from '@/hooks/use-ad-system';

interface AppLayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

export default function AppLayout({ children, showSidebar = true }: AppLayoutProps) {
  const { configs } = useAdSystem();

  return (
    <div className="min-h-screen bg-background">
      {/* Header Ads */}
      <div className="border-b border-border">
        <HeaderAds adConfigs={configs} />
      </div>

      <div className="flex">
        {/* Main Content */}
        <main className={`flex-1 ${showSidebar ? 'pr-4' : ''}`}>
          {children}
        </main>

        {/* Sidebar with Ads */}
        {showSidebar && (
          <aside className="w-80 flex-shrink-0 p-4 border-l border-border">
            <SidebarAds adConfigs={configs} />
          </aside>
        )}
      </div>

      {/* Footer Ads */}
      <footer className="border-t border-border mt-8">
        <FooterAds adConfigs={configs} />
      </footer>
    </div>
  );
}