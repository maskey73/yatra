'use client';

import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { SoftButton } from '@/components/ui/soft-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Save, 
  Camera,
  MapPinned,
  Heart,
  CalendarCheck,
  Shield,
  Bell,
  Sparkles,
  Edit3,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function UserProfilePage() {
  const auth = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: auth?.user?.name || '',
    email: auth?.user?.email || '',
    phone: '',
    country: '',
    emergencyContact: {
      name: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (auth?.user) {
      setFormData({
        name: auth.user.name || '',
        email: auth.user.email || '',
        phone: (auth.user as any).phone || '',
        country: (auth.user as any).country || '',
        emergencyContact: (auth.user as any).emergencyContact || { name: '', phone: '' },
      });
      setIsLoading(false);
    }
  }, [auth?.user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.put('/auth/me', formData);
      await auth?.refreshUser();
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { 
      label: 'Places Visited', 
      value: auth?.user?.stats?.placesVisited || 0, 
      icon: MapPinned,
      color: 'from-blue-500 to-cyan-500'
    },
    { 
      label: 'Saved Places', 
      value: auth?.user?.stats?.pinsCreated || 0, 
      icon: Heart,
      color: 'from-rose-500 to-pink-500'
    },
    { 
      label: 'Total Bookings', 
      value: auth?.user?.stats?.upcomingTrips || 0, 
      icon: CalendarCheck,
      color: 'from-emerald-500 to-teal-500'
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-48 rounded-2xl" />
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl pb-8">
      <div className="premium-hero overflow-hidden p-8">
        <div className="relative p-0">
          {/* Background decoration */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary/20 rounded-full blur-2xl" />
          </div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
            {/* Profile Picture with Glass Effect */}
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <div className="h-28 w-28 rounded-full bg-gradient-to-br from-white/30 to-white/10 p-1 backdrop-blur-sm">
                <div className="h-full w-full rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-white/30">
                  <User className="h-14 w-14 text-muted-foreground" />
                </div>
              </div>
              <button className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 transition-colors">
                <Camera className="h-4 w-4" />
              </button>
            </motion.div>
            
            <div className="text-center md:text-left flex-1">
              <h1 className="premium-heading text-3xl font-bold text-white mb-1">
                {auth?.user?.name}
              </h1>
              <p className="text-white/70 mb-3">{auth?.user?.email}</p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <Badge variant="secondary" className="glass text-white border-white/30">
                  <Shield className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
                <Badge variant="secondary" className="glass text-white border-white/30">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              </div>
            </div>
            
            <div className="flex gap-2">
              {!editing ? (
                <SoftButton variant="soft" onClick={() => setEditing(true)} className="gap-2">
                  <Edit3 className="h-4 w-4" />
                  Edit Profile
                </SoftButton>
              ) : (
                <Button variant="outline" onClick={() => setEditing(false)} className="gap-2">
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats - Glass Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <GlassCard className="p-6 text-center" hover="none">
                <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Profile Form - Glass Card */}
      <GlassCard className="overflow-hidden premium-surface">
        <div className="p-6 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Personal Information</h2>
            </div>
            {!editing && (
              <SoftButton variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </SoftButton>
            )}
          </div>
        </div>
        
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  Full Name
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!editing}
                  required
                  className={`transition-all ${editing ? 'bg-background' : 'bg-muted/50'}`}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  Email Address
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-muted/50"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone Number
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!editing}
                  placeholder="+977 9XXXXXXXXX"
                  className={`transition-all ${editing ? 'bg-background' : 'bg-muted/50'}`}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Country
                </label>
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  disabled={!editing}
                  placeholder="Your country"
                  className={`transition-all ${editing ? 'bg-background' : 'bg-muted/50'}`}
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="pt-4 border-t border-border/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Emergency Contact
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Contact Name</label>
                  <Input
                    value={formData.emergencyContact.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        emergencyContact: {
                          ...formData.emergencyContact,
                          name: e.target.value,
                        },
                      })
                    }
                    disabled={!editing}
                    placeholder="Full name"
                    className={`transition-all ${editing ? 'bg-background' : 'bg-muted/50'}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Contact Phone</label>
                  <Input
                    type="tel"
                    value={formData.emergencyContact.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        emergencyContact: {
                          ...formData.emergencyContact,
                          phone: e.target.value,
                        },
                      })
                    }
                    disabled={!editing}
                    placeholder="+977 9XXXXXXXXX"
                    className={`transition-all ${editing ? 'bg-background' : 'bg-muted/50'}`}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {editing && (
              <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <SoftButton type="submit" disabled={loading} className="gap-2">
                  <Save className="h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </SoftButton>
              </div>
            )}
          </form>
        </div>
      </GlassCard>

      {/* Account Settings - Glass Card */}
      <GlassCard className="overflow-hidden premium-surface">
        <div className="p-6 border-b border-border/50">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Account Settings</h2>
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Receive emails about your bookings and special offers
                </p>
              </div>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/30 border-emerald-500/30">
              Enabled
            </Badge>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Account Status</p>
                <p className="text-sm text-muted-foreground">
                  Your account is active and verified
                </p>
              </div>
            </div>
            <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/30">
              Active
            </Badge>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
