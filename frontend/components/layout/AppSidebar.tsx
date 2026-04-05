'use client';

import { useContext, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AuthContext } from '@/context/AuthContext';
import { ChevronDown, LogOut, User } from 'lucide-react';

interface SidebarItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: SidebarItem[];
}

interface AppSidebarProps {
  items: SidebarItem[];
  user?: {
    name: string;
    email: string;
    avatar?: string;
    role: string;
  };
  variant?: 'discovery' | 'transaction';
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

const roleLabels: Record<string, string> = {
  admin: 'Admin Workspace',
  guide: 'Guide Workspace',
  tourist: 'Traveler Workspace',
};

const profileHrefs: Record<string, string> = {
  admin: '/admin/settings',
  guide: '/guide/profile',
  tourist: '/user/profile',
};

export function AppSidebar({
  items,
  user,
  variant = 'discovery',
  isMobile = false,
  isOpen = true,
  onClose,
  className,
}: AppSidebarProps) {
  const pathname = usePathname();
  const auth = useContext(AuthContext);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const surfaceClasses = useMemo(() => {
    if (variant === 'transaction') {
      return 'bg-card border-r border-border';
    }
    return 'bg-card border-r border-border';
  }, [variant]);

  const isActive = (href: string) => {
    if (href === pathname) return true;
    if (href !== '/' && pathname.startsWith(`${href}/`)) return true;
    return false;
  };

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((item) => item !== href) : [...prev, href]
    );
  };

  const renderItem = (item: SidebarItem, level = 0) => {
    const active = isActive(item.href);
    const hasChildren = (item.children?.length ?? 0) > 0;
    const isExpanded = expandedItems.includes(item.href);
    const Icon = item.icon;

    if (hasChildren) {
      return (
        <div key={item.href}>
          <button
            type="button"
            onClick={() => toggleExpanded(item.href)}
            className={cn(
              'w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
              'text-muted-foreground hover:text-foreground hover:bg-muted/60',
              active && 'bg-muted text-foreground',
              level > 0 && 'ml-5'
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1 truncate text-left">{item.label}</span>
            {item.badge ? (
              <Badge variant="secondary" className="h-5 min-w-5 justify-center text-xs">
                {item.badge}
              </Badge>
            ) : null}
            <ChevronDown
              className={cn('h-4 w-4 opacity-60 transition-transform', isExpanded && 'rotate-180')}
            />
          </button>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-1 space-y-1">
                  {item.children?.map((child) => renderItem(child, level + 1))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => {
          if (isMobile) onClose?.();
        }}
        className={cn(
          'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
          active
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
          level > 0 && 'ml-5'
        )}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="flex-1 truncate">{item.label}</span>
        {item.badge ? (
          <Badge variant={active ? 'secondary' : 'outline'} className="h-5 min-w-5 justify-center text-xs">
            {item.badge}
          </Badge>
        ) : null}
      </Link>
    );
  };

  const sidebarContent = (
    <aside className={cn('flex h-full w-64 flex-col', surfaceClasses, className)}>
      <div className="border-b border-border px-5 py-5">
        <Link href={user ? profileHrefs[user.role] ?? '/' : '/'} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 17l4.5-6 3.5 4 2.8-3.6 5.2 5.6" />
              <path d="M5 19h14" />
              <circle cx="17" cy="6.5" r="1.8" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-semibold leading-tight">Yatra</p>
            <p className="text-xs text-muted-foreground">{user ? roleLabels[user.role] ?? 'Workspace' : 'Workspace'}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">{items.map((item) => renderItem(item))}</nav>

      {user ? (
        <div className="border-t border-border px-3 py-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl px-2 py-2">
            <div className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full border border-border">
              <Image
                src={user.avatar || '/placeholder.svg'}
                alt={user.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-1.5">
            <Link
              href={profileHrefs[user.role] ?? '/'}
              className="flex-1"
              onClick={() => {
                if (isMobile) onClose?.();
              }}
            >
              <Button variant="outline" size="sm" className="w-full text-xs">
                <User className="mr-1.5 h-3.5 w-3.5" />
                Profile
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="px-2.5"
              onClick={() => auth?.logout()}
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </aside>
  );

  if (!isMobile) {
    return sidebarContent;
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 26, stiffness: 230 }}
            className="fixed left-0 top-0 z-50 h-full"
          >
            {sidebarContent}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
