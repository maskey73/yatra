'use client';

import { ReactNode, useContext } from 'react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AuthContext } from '@/context/AuthContext';
import { NotificationContext } from '@/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowLeft, Bell, Check, LogOut, Menu, Search, Settings, User } from 'lucide-react';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  showBack?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  showUserMenu?: boolean;
  showMobileMenu?: boolean;
  className?: string;
  onBackClick?: () => void;
  onMobileMenuClick?: () => void;
}

const profileHrefs: Record<string, string> = {
  admin: '/admin/settings',
  guide: '/guide/profile',
  tourist: '/user/profile',
};

export function AppHeader({
  title,
  subtitle,
  actions,
  showBack = false,
  showSearch = false,
  showNotifications = true,
  showUserMenu = true,
  showMobileMenu = true,
  className,
  onBackClick,
  onMobileMenuClick,
}: AppHeaderProps) {
  const router = useRouter();
  const auth = useContext(AuthContext);
  const notifCtx = useContext(NotificationContext);

  return (
    <header className={cn('sticky top-0 z-40 h-16 w-full border-b border-border bg-background', className)}>
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {showMobileMenu ? (
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMobileMenuClick}>
              <Menu className="h-5 w-5" />
            </Button>
          ) : null}

          {showBack ? (
            <Button variant="ghost" size="icon" className="hidden lg:inline-flex" onClick={onBackClick}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          ) : null}

          {title || subtitle ? (
            <div className="min-w-0">
              {title ? <h2 className="truncate text-sm font-semibold text-foreground">{title}</h2> : null}
              {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
            </div>
          ) : null}
        </div>

        {showSearch ? (
          <div className="hidden max-w-sm flex-1 md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search"
                className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-primary/25"
              />
            </div>
          </div>
        ) : (
          <div className="hidden md:block" />
        )}

        <div className="flex items-center gap-1.5">
          {actions}

          {showNotifications ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  {notifCtx && notifCtx.unreadCount > 0 ? (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
                  ) : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between border-b px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">Notifications</p>
                    {notifCtx && notifCtx.unreadCount > 0 ? (
                      <Badge variant="destructive" className="h-5 min-w-5 text-xs">
                        {notifCtx.unreadCount}
                      </Badge>
                    ) : null}
                  </div>
                  {notifCtx && notifCtx.unreadCount > 0 ? (
                    <button
                      onClick={() => notifCtx.markAllAsRead()}
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <Check className="h-3 w-3" />
                      Mark all read
                    </button>
                  ) : null}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifCtx && notifCtx.notifications.length > 0 ? (
                    notifCtx.notifications.slice(0, 10).map((notif) => (
                      <DropdownMenuItem
                        key={notif._id}
                        className={cn(
                          'cursor-pointer flex flex-col items-start gap-0.5 px-3 py-3',
                          !notif.read && 'bg-primary/5'
                        )}
                        onClick={() => {
                          if (!notif.read) notifCtx.markAsRead(notif._id);
                          if (notif.data?.bookingId) {
                            const role = auth?.user?.role;
                            router.push(role === 'guide' ? '/guide/bookings' : '/user/bookings');
                          }
                        }}
                      >
                        <span className="text-sm font-medium">{notif.title}</span>
                        <span className="line-clamp-1 text-xs text-muted-foreground">{notif.message}</span>
                        <span className="text-xs text-muted-foreground/70">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </DropdownMenuItem>
                    ))
                  ) : (
                    <div className="py-8 text-center text-sm text-muted-foreground">No notifications yet</div>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          <ThemeToggle />

          {showUserMenu && auth?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <div className="relative h-8 w-8 overflow-hidden rounded-full border border-border">
                    <Image src={auth.user.avatar || '/placeholder.svg'} alt={auth.user.name} fill className="object-cover" />
                  </div>
                  <div className="hidden max-w-[120px] text-left md:block">
                    <p className="truncate text-xs font-medium leading-tight">{auth.user.name}</p>
                    <p className="truncate text-xs capitalize text-muted-foreground leading-tight">
                      {auth.user.role === 'tourist' ? 'Traveler' : auth.user.role}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="border-b px-3 py-2.5">
                  <p className="text-sm font-medium">{auth.user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{auth.user.email}</p>
                </div>
                <DropdownMenuItem asChild>
                  <Link href={profileHrefs[auth.user.role] ?? '/'} className="flex cursor-pointer items-center gap-2">
                    <User className="h-4 w-4" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                {auth.user.role === 'admin' ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin/settings" className="flex cursor-pointer items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:bg-destructive/5 focus:text-destructive"
                  onClick={() => auth.logout()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
    </header>
  );
}
