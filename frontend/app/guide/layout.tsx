'use client';

import { useContext, useEffect, useState, useCallback } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { NotificationContext } from '@/context/NotificationContext';
import { useRouter, usePathname } from 'next/navigation';
import api from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppContent } from '@/components/layout/AppContent';
import { ErrorBoundary } from '@/components/error-boundary';
import { GuidePortalSkeleton } from '@/components/ui/skeleton-cards';
import { Switch } from '@/components/ui/switch';
import { BookOpen, Calendar, LayoutDashboard, MapPin, User, Wifi, WifiOff } from 'lucide-react';

const guideNavItems = [
  { href: '/guide/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/guide/bookings', label: 'Bookings', icon: BookOpen },
  { href: '/guide/availability', label: 'Availability', icon: Calendar },
  { href: '/guide/places', label: 'My Places', icon: MapPin },
  { href: '/guide/profile', label: 'Profile', icon: User },
];

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  const auth = useContext(AuthContext);
  const notifCtx = useContext(NotificationContext);
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [togglingOnline, setTogglingOnline] = useState(false);

  useEffect(() => {
    if (!auth?.isLoading && (!auth?.user || auth.user.role !== 'guide')) {
      router.push('/login');
    }
  }, [auth, router]);

  useEffect(() => {
    if (auth?.user?.role === 'guide') {
      setIsOnline(Boolean(auth.user.available));
    }
  }, [auth?.user]);

  const handleToggleOnline = useCallback(async () => {
    if (togglingOnline) return;
    setTogglingOnline(true);
    const nextStatus = !isOnline;
    setIsOnline(nextStatus);

    try {
      await api.put('/guides/me/availability', { available: nextStatus });
      notifCtx?.socket?.emit('guide:toggle-online', { online: nextStatus });
    } catch {
      setIsOnline(!nextStatus);
    } finally {
      setTogglingOnline(false);
    }
  }, [isOnline, togglingOnline, notifCtx?.socket]);

  const getPageTitle = () => {
    const item = guideNavItems.find((nav) => nav.href === pathname || pathname.startsWith(`${nav.href}/`));
    return item?.label ?? 'Dashboard';
  };

  const getPageSubtitle = () => {
    switch (pathname) {
      case '/guide/dashboard':
        return 'Requests, earnings, and profile health';
      case '/guide/bookings':
        return 'Manage incoming and active trips';
      case '/guide/availability':
        return 'Control when travelers can book you';
      case '/guide/places':
        return 'Places you currently cover';
      case '/guide/profile':
        return 'Public profile and pricing details';
      default:
        return '';
    }
  };

  if (auth?.isLoading || !auth?.user || auth.user.role !== 'guide') {
    return <GuidePortalSkeleton />;
  }

  const onlineToggle = (
    <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5">
      {isOnline ? <Wifi className="h-4 w-4 text-primary" /> : <WifiOff className="h-4 w-4 text-muted-foreground" />}
      <span className={isOnline ? 'hidden text-xs font-medium text-primary sm:inline' : 'hidden text-xs font-medium text-muted-foreground sm:inline'}>
        {isOnline ? 'Online' : 'Offline'}
      </span>
      <Switch
        checked={isOnline}
        onCheckedChange={handleToggleOnline}
        disabled={togglingOnline}
        className="data-[state=checked]:bg-primary"
      />
    </div>
  );

  return (
    <AppShell>
      <div className="flex h-screen overflow-hidden bg-background">
        <div className="hidden lg:flex">
          <AppSidebar
            items={guideNavItems}
            user={{
              name: auth.user.name,
              email: auth.user.email,
              avatar: auth.user.avatar,
              role: 'guide',
            }}
          />
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          <AppHeader
            title={getPageTitle()}
            subtitle={getPageSubtitle()}
            showBack={pathname !== '/guide/dashboard'}
            showSearch={false}
            showNotifications={true}
            showUserMenu={true}
            showMobileMenu={true}
            onBackClick={() => router.back()}
            onMobileMenuClick={() => setSidebarOpen(true)}
            actions={onlineToggle}
          />

          <AppContent maxWidth="full">
            <ErrorBoundary>{children}</ErrorBoundary>
          </AppContent>
        </div>
      </div>

      <AppSidebar
        items={guideNavItems}
        user={{
          name: auth.user.name,
          email: auth.user.email,
          avatar: auth.user.avatar,
          role: 'guide',
        }}
        isMobile={true}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
    </AppShell>
  );
}
