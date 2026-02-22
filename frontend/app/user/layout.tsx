'use client';

import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { NotificationContext } from '@/context/NotificationContext';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  MapPin,
  Users,
  Calendar,
  Route,
  User as UserIcon,
  Heart,
  LogOut,
  ChevronDown,
  Menu,
  Bell,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const sidebarVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const navItemVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.3 } },
};

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const auth = useContext(AuthContext);
  const notifCtx = useContext(NotificationContext);
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!auth?.loading && (!auth?.user || auth.user.role !== 'tourist')) {
      router.push('/login');
    }
  }, [auth, router]);

  if (auth?.loading || !auth?.user || auth.user.role !== 'tourist') {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative h-16 w-16 mx-auto">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary"
            />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 text-muted-foreground"
          >
            Loading your dashboard...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { href: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/user/explore', label: 'Explore Map', icon: MapPin },
    { href: '/user/places', label: 'Places', icon: MapPin },
    { href: '/user/guides', label: 'Guides', icon: Users },
    { href: '/user/bookings', label: 'My Bookings', icon: Calendar },
    { href: '/user/trips', label: 'Trip Planner', icon: Route },
    { href: '/user/wishlist', label: 'Saved Places', icon: Heart },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-border/50">
            <Link href="/user/dashboard" className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 10 }}
                className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center"
              >
                <span className="text-white font-bold text-lg">Y</span>
              </motion.div>
              <div>
                <h1 className="font-serif text-xl font-bold text-primary">Yatra Nepal</h1>
                <p className="text-xs text-muted-foreground">Explore the Himalayas</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <motion.nav
            variants={sidebarVariants}
            initial="hidden"
            animate="visible"
            className="flex-1 py-4 px-3 space-y-1 overflow-y-auto"
          >
            {navItems.map((item, i) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <motion.div key={item.href} variants={navItemVariants}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 bg-primary rounded-xl"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-3">
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-border/50">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-600 hover:bg-red-50"
              onClick={auth.logout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="hidden sm:block">
              <h2 className="text-sm font-medium text-muted-foreground">
                {navItems.find((n) => n.href === pathname)?.label || 'Dashboard'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {notifCtx && notifCtx.unreadCount > 0 && (
                      <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-card" />
                    )}
                  </Button>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between px-3 py-2 border-b">
                  <p className="text-sm font-medium">Notifications</p>
                  {notifCtx && notifCtx.unreadCount > 0 && (
                    <button
                      onClick={() => notifCtx.markAllAsRead()}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifCtx && notifCtx.notifications.length > 0 ? (
                    notifCtx.notifications.slice(0, 10).map((notif) => (
                      <DropdownMenuItem
                        key={notif._id}
                        className={`cursor-pointer flex flex-col items-start gap-1 py-3 ${!notif.read ? 'bg-primary/5' : ''}`}
                        onClick={() => {
                          if (!notif.read) notifCtx.markAsRead(notif._id);
                          if (notif.data?.bookingId) router.push('/user/bookings');
                        }}
                      >
                        <span className="text-sm font-medium">{notif.title}</span>
                        <span className="text-xs text-muted-foreground">{notif.message}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </DropdownMenuItem>
                    ))
                  ) : (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                      No notifications yet
                    </div>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Avatar Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-muted transition-colors outline-none"
                >
                  <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-primary/30">
                    <Image
                      src={auth.user.avatar || '/placeholder.svg'}
                      alt={auth.user.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium leading-tight">{auth.user.name}</p>
                    <p className="text-xs text-muted-foreground leading-tight">Tourist</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
                </motion.button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2 border-b border-border/50">
                  <p className="text-sm font-medium">{auth.user.name}</p>
                  <p className="text-xs text-muted-foreground">{auth.user.email}</p>
                </div>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/user/profile" className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/user/bookings" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    My Bookings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/user/wishlist" className="flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Saved Places
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                  onClick={auth.logout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="container mx-auto p-6 lg:p-8 max-w-7xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
