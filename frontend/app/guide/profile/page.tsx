'use client';

import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Star, MapPin, Languages, DollarSign, KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function GuideProfilePage() {
  const auth = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetRequesting, setResetRequesting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleRequestPasswordReset = async () => {
    setResetRequesting(true);
    try {
      await api.post('/auth/request-password-reset', { message: resetMessage });
      toast.success('Password reset request sent to admin!');
      setResetSent(true);
      setResetMessage('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    } finally {
      setResetRequesting(false);
    }
  };
  
  const [formData, setFormData] = useState({
    name: auth?.user?.name || '',
    bio: '',
    pricePerDay: 0,
    languages: [] as string[],
    specializations: [] as string[],
    experience: '',
  });

  useEffect(() => {
    if (auth?.user) {
      setFormData({
        name: auth.user.name || '',
        bio: (auth.user as any).bio || '',
        pricePerDay: (auth.user as any).pricePerDay || 0,
        languages: (auth.user as any).languages?.map((l: any) => l.name).join(', ') || '',
        specializations: (auth.user as any).specializations?.join(', ') || '',
        experience: (auth.user as any).experience || '',
      } as any);
    }
  }, [auth?.user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.put('/auth/me', {
        name: formData.name,
        bio: formData.bio,
        pricePerDay: Number(formData.pricePerDay),
        languages: (formData.languages as any)
          .split(',')
          .map((l: string) => ({ name: l.trim(), code: l.trim().substring(0, 2).toLowerCase() })),
        specializations: (formData.specializations as any).split(',').map((s: string) => s.trim()),
        experience: formData.experience,
      });
      
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your guide information</p>
        </div>
        {!editing && (
          <Button onClick={() => setEditing(true)}>Edit Profile</Button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-yellow-50 p-3 rounded-lg">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{auth?.user?.rating || 0}/5</p>
              <p className="text-sm text-muted-foreground">Rating</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <MapPin className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{auth?.user?.totalTrips || 0}</p>
              <p className="text-sm text-muted-foreground">Total Trips</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">Rs. {((auth?.user as any)?.pricePerDay || 0).toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Per Day</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!editing}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">Bio</label>
              <Textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                disabled={!editing}
                rows={4}
                placeholder="Tell tourists about yourself and your guiding experience..."
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price Per Day ($)</label>
                <Input
                  type="number"
                  value={formData.pricePerDay}
                  onChange={(e) => setFormData({ ...formData, pricePerDay: Number(e.target.value) })}
                  disabled={!editing}
                  min="0"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Experience</label>
                <Input
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  disabled={!editing}
                  placeholder="e.g., 5+ years"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Languages (comma-separated)</label>
              <Input
                value={formData.languages}
                onChange={(e) => setFormData({ ...formData, languages: e.target.value as any })}
                disabled={!editing}
                placeholder="e.g., English, Nepali, Hindi"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Specializations (comma-separated)</label>
              <Input
                value={formData.specializations}
                onChange={(e) => setFormData({ ...formData, specializations: e.target.value as any })}
                disabled={!editing}
                placeholder="e.g., Trekking, Cultural Tours, Wildlife"
              />
            </div>

            {editing && (
              <>
                <Separator />
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        name: auth?.user?.name || '',
                        bio: (auth?.user as any)?.bio || '',
                        pricePerDay: (auth?.user as any)?.pricePerDay || 0,
                        languages: (auth?.user as any)?.languages?.map((l: any) => l.name).join(', ') || '',
                        specializations: (auth?.user as any)?.specializations?.join(', ') || '',
                        experience: (auth?.user as any)?.experience || '',
                      } as any);
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Password Reset Request */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5" />
            Password Reset
          </CardTitle>
        </CardHeader>
        <CardContent>
          {resetSent ? (
            <div className="text-center py-4">
              <div className="h-12 w-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-3">
                <KeyRound className="h-6 w-6 text-emerald-600" />
              </div>
              <p className="font-medium text-emerald-700">Request Sent!</p>
              <p className="text-sm text-muted-foreground mt-1">
                An admin will reset your password and you&apos;ll be notified.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setResetSent(false)}
              >
                Send Another Request
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Forgot your password? Send a reset request to the admin. They will set a new password for you.
              </p>
              <div>
                <label className="text-sm font-medium">Reason (optional)</label>
                <Input
                  value={resetMessage}
                  onChange={(e) => setResetMessage(e.target.value)}
                  placeholder="e.g., I forgot my password"
                />
              </div>
              <Button
                onClick={handleRequestPasswordReset}
                disabled={resetRequesting}
                variant="outline"
              >
                {resetRequesting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4 mr-2" />
                    Request Password Reset
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
