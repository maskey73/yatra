'use client';

// BottomTabBar — mobile navigation bar placeholder
// The layout-new.tsx files reference this component for the mobile tab bar.
// Extend with actual navigation links as needed.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MapPin, Calendar, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomTabBarProps {
  userRole: 'tourist' | 'guide' | 'admin';
}

const touristTabs = [
  { href: '/user/dashboard', label: 'Home',     icon: LayoutDashboard },
  { href: '/user/explore',   label: 'Explore',  icon: MapPin },
  { href: '/user/bookings',  label: 'Bookings', icon: Calendar },
  { href: '/user/profile',   label: 'Profile',  icon: User },
];

const guideTabs = [
  { href: '/guide/dashboard', label: 'Home',     icon: LayoutDashboard },
  { href: '/guide/bookings',  label: 'Bookings', icon: Calendar },
  { href: '/guide/places',    label: 'Places',   icon: MapPin },
  { href: '/guide/profile',   label: 'Profile',  icon: User },
];

export function BottomTabBar({ userRole }: BottomTabBarProps) {
  const pathname = usePathname();
  const tabs = userRole === 'guide' ? guideTabs : touristTabs;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex lg:hidden bg-background/95 backdrop-blur
                 border-t border-border shadow-lg pb-safe"
      aria-label="Mobile navigation"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href || pathname.startsWith(tab.href + '/');
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex flex-1 flex-col items-center justify-center py-2 gap-0.5 transition-colors',
              active
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className={cn('h-5 w-5', active && 'stroke-[2.5]')} />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
