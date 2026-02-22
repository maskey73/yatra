'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  CheckCircle,
  XCircle,
  Ban,
  Search,
  Star,
  Pencil,
  ShieldOff,
  Eye,
  EyeOff,
  UserX,
  RefreshCw,
  Users,
  ShieldCheck,
  AlertTriangle,
  KeyRound,
  Clock,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';

interface Guide {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  verified: boolean;
  available: boolean;
  rating: number;
  reviewCount: number;
  totalTrips: number;
  pricePerDay: number;
  bio?: string;
  experience?: string;
  location?: string;
  licenseNumber?: string;
  phone?: string;
  languages: Array<{ name: string; code: string }>;
  specializations: string[];
  certifications: string[];
  offerings: string[];
  createdAt: string;
}

const AVAILABLE_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ne', name: 'Nepali' },
  { code: 'hi', name: 'Hindi' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'es', name: 'Spanish' },
];

const SPECIALIZATIONS = [
  'Trekking', 'Cultural Tours', 'Adventure', 'Photography',
  'Wildlife', 'Spiritual', 'Food Tours', 'Mountain Climbing',
];

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'verified' | 'unverified' | 'suspended'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Edit modal
  const [editGuide, setEditGuide] = useState<Guide | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Confirm dialogs
  const [revokeTarget, setRevokeTarget] = useState<Guide | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<Guide | null>(null);

  // Password reset
  const [passwordResetTarget, setPasswordResetTarget] = useState<Guide | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetRequests, setResetRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchGuides();
    fetchResetRequests();
  }, []);

  const fetchGuides = async () => {
    try {
      const response = await api.get('/guides');
      setGuides(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch guides:', error);
      toast.error('Failed to load guides');
    } finally {
      setLoading(false);
    }
  };

  const fetchResetRequests = async () => {
    try {
      const res = await api.get('/auth/password-reset-requests');
      setResetRequests(res.data.data || []);
    } catch {
      // silently fail - admin might not have any requests
    }
  };

  const handlePasswordReset = async () => {
    if (!passwordResetTarget || !newPassword) return;
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setResettingPassword(true);
    try {
      await api.patch(`/auth/users/${passwordResetTarget._id}/reset-password`, {
        newPassword,
      });
      toast.success(`Password reset for ${passwordResetTarget.name}`);
      setPasswordResetTarget(null);
      setNewPassword('');
      setShowPassword(false);
      // Remove any matching reset requests
      setResetRequests((prev) =>
        prev.filter((r) => r.data?.requesterId !== passwordResetTarget._id)
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setResettingPassword(false);
    }
  };

  const dismissResetRequest = (requestId: string) => {
    setResetRequests((prev) => prev.filter((r) => r._id !== requestId));
  };

  const openEditModal = (guide: Guide) => {
    setEditGuide(guide);
    setEditForm({
      name: guide.name || '',
      email: guide.email || '',
      bio: guide.bio || '',
      pricePerDay: guide.pricePerDay || 0,
      experience: guide.experience || '',
      location: guide.location || '',
      licenseNumber: guide.licenseNumber || '',
      phone: guide.phone || '',
      languages: guide.languages || [],
      specializations: guide.specializations || [],
      available: guide.available,
      verified: guide.verified,
    });
  };

  const handleEditSave = async () => {
    if (!editGuide) return;
    setSaving(true);
    try {
      await api.put(`/auth/users/${editGuide._id}/admin-update`, editForm);
      toast.success('Guide updated successfully');
      setEditGuide(null);
      fetchGuides();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update guide');
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (guideId: string) => {
    try {
      await api.patch(`/auth/users/${guideId}/verify`, { verified: true });
      toast.success('Guide verified successfully');
      fetchGuides();
    } catch (error) {
      toast.error('Failed to verify guide');
    }
  };

  const handleUnverify = async (guideId: string) => {
    try {
      await api.patch(`/auth/users/${guideId}/verify`, { verified: false });
      toast.success('Guide verification removed');
      fetchGuides();
    } catch (error) {
      toast.error('Failed to unverify guide');
    }
  };

  const handleSuspend = async () => {
    if (!suspendTarget) return;
    try {
      await api.patch(`/auth/users/${suspendTarget._id}/suspend`);
      toast.success(`${suspendTarget.name} has been suspended`);
      setSuspendTarget(null);
      fetchGuides();
    } catch (error) {
      toast.error('Failed to suspend guide');
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    try {
      await api.patch(`/auth/users/${revokeTarget._id}/revoke`);
      toast.success(`${revokeTarget.name}'s guide access has been revoked`);
      setRevokeTarget(null);
      fetchGuides();
    } catch (error) {
      toast.error('Failed to revoke guide access');
    }
  };

  const toggleLanguage = (lang: { code: string; name: string }) => {
    const exists = editForm.languages.some((l: any) => l.code === lang.code);
    if (exists) {
      setEditForm({
        ...editForm,
        languages: editForm.languages.filter((l: any) => l.code !== lang.code),
      });
    } else {
      setEditForm({
        ...editForm,
        languages: [...editForm.languages, lang],
      });
    }
  };

  const toggleSpecialization = (spec: string) => {
    const exists = editForm.specializations.includes(spec);
    if (exists) {
      setEditForm({
        ...editForm,
        specializations: editForm.specializations.filter((s: string) => s !== spec),
      });
    } else {
      setEditForm({
        ...editForm,
        specializations: [...editForm.specializations, spec],
      });
    }
  };

  const filteredGuides = guides
    .filter((guide) => {
      if (filter === 'verified') return guide.verified;
      if (filter === 'unverified') return !guide.verified;
      if (filter === 'suspended') return !guide.verified && !guide.available;
      return true;
    })
    .filter((guide) =>
      guide.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const stats = {
    total: guides.length,
    verified: guides.filter((g) => g.verified).length,
    unverified: guides.filter((g) => !g.verified).length,
    suspended: guides.filter((g) => !g.verified && !g.available).length,
  };

  if (loading) {
    return <div className="p-8">Loading guides...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Manage Guides</h1>
        <p className="text-muted-foreground mt-1">Edit details, verify, suspend or revoke guide access</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('all')}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Guides</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('verified')}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-100">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.verified}</p>
              <p className="text-xs text-muted-foreground">Verified</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('unverified')}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.unverified}</p>
              <p className="text-xs text-muted-foreground">Unverified</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter('suspended')}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100">
              <Ban className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.suspended}</p>
              <p className="text-xs text-muted-foreground">Suspended</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Password Reset Requests */}
      {resetRequests.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <KeyRound className="h-5 w-5 text-amber-600" />
              <h3 className="font-semibold text-amber-800">
                Password Reset Requests ({resetRequests.length})
              </h3>
            </div>
            <div className="space-y-2">
              {resetRequests.map((req) => (
                <div
                  key={req._id}
                  className="flex items-center justify-between gap-3 p-3 bg-white rounded-lg border"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="font-medium text-sm">{req.data?.requesterName}</span>
                      <span className="text-xs text-muted-foreground">({req.data?.requesterEmail})</span>
                      <Badge variant="outline" className="text-xs">{req.data?.requesterRole}</Badge>
                    </div>
                    {req.data?.message && (
                      <p className="text-xs text-muted-foreground mt-1 ml-6">
                        &quot;{req.data.message}&quot;
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1 ml-6 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => {
                        const guide = guides.find((g) => g._id === req.data?.requesterId);
                        if (guide) {
                          setPasswordResetTarget(guide);
                          setNewPassword('');
                          setShowPassword(false);
                        } else {
                          toast.error('Guide not found in current list');
                        }
                      }}
                    >
                      <KeyRound className="h-3 w-3 mr-1" />
                      Reset
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => dismissResetRequest(req._id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Guides</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="unverified">Unverified</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={fetchGuides}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filteredGuides.length} of {guides.length} guides
      </p>

      {/* Guides List */}
      {filteredGuides.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No guides found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredGuides.map((guide) => (
            <Card key={guide._id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-muted flex-shrink-0">
                    <Image
                      src={guide.avatar || '/placeholder.svg'}
                      alt={guide.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-lg">{guide.name}</h3>
                      {guide.verified ? (
                        <Badge className="bg-emerald-500 text-white gap-1">
                          <CheckCircle className="h-3 w-3" /> Verified
                        </Badge>
                      ) : guide.available ? (
                        <Badge variant="secondary">Unverified</Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <Ban className="h-3 w-3" /> Suspended
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">{guide.email}</p>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span>{guide.rating}/5 ({guide.reviewCount} reviews)</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Trips:</span> {guide.totalTrips}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Rate:</span> Rs. {guide.pricePerDay?.toLocaleString()}/day
                      </div>
                      {guide.experience && (
                        <div>
                          <span className="text-muted-foreground">Exp:</span> {guide.experience}
                        </div>
                      )}
                      {guide.location && (
                        <div>
                          <span className="text-muted-foreground">Location:</span> {guide.location}
                        </div>
                      )}
                    </div>

                    {guide.languages && guide.languages.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {guide.languages.map((lang) => (
                          <Badge key={lang.code} variant="outline" className="text-xs">
                            {lang.name}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {guide.specializations && guide.specializations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {guide.specializations.map((spec) => (
                          <Badge key={spec} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground mt-2">
                      Joined {new Date(guide.createdAt).toLocaleDateString()}
                      {guide.licenseNumber && <> · License: {guide.licenseNumber}</>}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(guide)}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>

                    {!guide.verified ? (
                      <Button
                        size="sm"
                        onClick={() => handleVerify(guide._id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Verify
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleUnverify(guide._id)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Unverify
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPasswordResetTarget(guide);
                        setNewPassword('');
                        setShowPassword(false);
                      }}
                    >
                      <KeyRound className="h-4 w-4 mr-1" />
                      Password
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-orange-600 border-orange-200 hover:bg-orange-50"
                      onClick={() => setSuspendTarget(guide)}
                    >
                      <Ban className="h-4 w-4 mr-1" />
                      Suspend
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setRevokeTarget(guide)}
                    >
                      <ShieldOff className="h-4 w-4 mr-1" />
                      Revoke
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ========== EDIT GUIDE DIALOG ========== */}
      <Dialog open={!!editGuide} onOpenChange={(open) => !open && setEditGuide(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Guide — {editGuide?.name}</DialogTitle>
            <DialogDescription>
              Update guide details. Changes are saved immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={editForm.location}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-bio">Bio</Label>
              <Textarea
                id="edit-bio"
                rows={3}
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              />
            </div>

            <Separator />

            {/* Professional Details */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-price">Price Per Day (Rs.)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  value={editForm.pricePerDay}
                  onChange={(e) => setEditForm({ ...editForm, pricePerDay: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-experience">Experience</Label>
                <Input
                  id="edit-experience"
                  placeholder="e.g. 5 years"
                  value={editForm.experience}
                  onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-license">License Number</Label>
                <Input
                  id="edit-license"
                  value={editForm.licenseNumber}
                  onChange={(e) => setEditForm({ ...editForm, licenseNumber: e.target.value })}
                />
              </div>
            </div>

            <Separator />

            {/* Languages */}
            <div className="space-y-2">
              <Label>Languages</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_LANGUAGES.map((lang) => {
                  const isSelected = editForm.languages?.some((l: any) => l.code === lang.code);
                  return (
                    <Badge
                      key={lang.code}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer select-none"
                      onClick={() => toggleLanguage(lang)}
                    >
                      {lang.name} {isSelected && '✓'}
                    </Badge>
                  );
                })}
              </div>
            </div>

            {/* Specializations */}
            <div className="space-y-2">
              <Label>Specializations</Label>
              <div className="flex flex-wrap gap-2">
                {SPECIALIZATIONS.map((spec) => {
                  const isSelected = editForm.specializations?.includes(spec);
                  return (
                    <Badge
                      key={spec}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer select-none"
                      onClick={() => toggleSpecialization(spec)}
                    >
                      {spec} {isSelected && '✓'}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Status Toggles */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.verified}
                  onChange={(e) => setEditForm({ ...editForm, verified: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm font-medium">Verified</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.available}
                  onChange={(e) => setEditForm({ ...editForm, available: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm font-medium">Available</span>
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditGuide(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== SUSPEND CONFIRM ========== */}
      <AlertDialog open={!!suspendTarget} onOpenChange={(open) => !open && setSuspendTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Suspend {suspendTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the guide as unavailable and remove their verification.
              They won&apos;t appear in search results or receive new bookings.
              You can re-verify them later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSuspend}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Suspend Guide
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ========== REVOKE ACCESS CONFIRM ========== */}
      <AlertDialog open={!!revokeTarget} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              Revoke Guide Access — {revokeTarget?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This is a severe action. The guide will be <strong>demoted to a tourist account</strong>.
              They will lose all guide privileges, active bookings may be affected, and they
              won&apos;t be able to operate as a guide anymore. This cannot be undone easily.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevoke}
              className="bg-red-600 hover:bg-red-700"
            >
              Revoke Access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ========== RESET PASSWORD DIALOG ========== */}
      <Dialog
        open={!!passwordResetTarget}
        onOpenChange={(open) => {
          if (!open) {
            setPasswordResetTarget(null);
            setNewPassword('');
            setShowPassword(false);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              Reset Password
            </DialogTitle>
            <DialogDescription>
              Set a new password for <strong>{passwordResetTarget?.name}</strong> ({passwordResetTarget?.email}).
              The guide will be notified that their password was changed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {newPassword && newPassword.length < 8 && (
                <p className="text-xs text-red-500">Password must be at least 8 characters</p>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
                let pass = '';
                for (let i = 0; i < 12; i++) pass += chars[Math.floor(Math.random() * chars.length)];
                setNewPassword(pass);
                setShowPassword(true);
              }}
            >
              Generate Random Password
            </Button>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordResetTarget(null);
                setNewPassword('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePasswordReset}
              disabled={resettingPassword || newPassword.length < 8}
            >
              {resettingPassword ? 'Resetting...' : 'Reset Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
