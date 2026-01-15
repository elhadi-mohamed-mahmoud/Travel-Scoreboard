import { useAuth } from "@/hooks/use-auth";
import { useUsers, useUpdateUser } from "@/hooks/use-users";
import { useLanguage } from "@/lib/language-context";
import { Layout } from "@/components/ui/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { ShieldAlert, Search, Edit2, Users, Plane, History, ArrowUpDown, ExternalLink, Settings, Image, Mail, Phone, Save, Loader2, Upload, Plus, MapPin, Calendar, Trash2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SiWhatsapp } from "react-icons/si";
import { useAppSettings, useUpdateAppSettings } from "@/hooks/use-app-settings";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const updateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  score: z.coerce.number().min(0, "Score must be positive"),
  travelCount: z.coerce.number().min(0, "Count must be positive"),
});

type UpdateFormValues = z.infer<typeof updateSchema>;

const bookingSchema = z.object({
  userId: z.string().min(1, "User is required"),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  departureAt: z.string().min(1, "Departure time is required"),
  arrivalAt: z.string().min(1, "Arrival time is required"),
  airline: z.string().optional(),
  flightNumber: z.string().optional(),
  bookingReference: z.string().optional(),
  seatClass: z.string().optional(),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

function useAdminStats() {
  return useQuery({
    queryKey: ['/api/admin/stats'],
    queryFn: async () => {
      const res = await fetch('/api/admin/stats', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json() as Promise<{ totalUsers: number; totalTravels: number }>;
    },
  });
}

function useAdminActivity() {
  return useQuery({
    queryKey: ['/api/admin/activity'],
    queryFn: async () => {
      const res = await fetch('/api/admin/activity', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch activity');
      return res.json();
    },
  });
}

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { settings, isLoading: settingsLoading, refetch: refetchSettings } = useAppSettings();
  const updateSettingsMutation = useUpdateAppSettings();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingUser, setEditingUser] = useState<any>(null);
  
  const [logoUrl, setLogoUrl] = useState(settings?.logoUrl || '');
  const [supportEmail, setSupportEmail] = useState(settings?.supportEmail || '');
  const [supportWhatsApp, setSupportWhatsApp] = useState(settings?.supportWhatsApp || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  
  const [addBookingOpen, setAddBookingOpen] = useState(false);
  const [selectedUserForBooking, setSelectedUserForBooking] = useState<string>("");
  const [viewingUserBookings, setViewingUserBookings] = useState<any>(null);

  useEffect(() => {
    if (settings) {
      setLogoUrl(settings.logoUrl || '');
      setSupportEmail(settings.supportEmail || '');
      setSupportWhatsApp(settings.supportWhatsApp || '');
    }
  }, [settings]);

  const { data: users, isLoading, refetch } = useQuery({
    queryKey: ['/api/users', searchTerm, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.set('search', searchTerm);
      if (sortBy) params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);
      const res = await fetch(`/api/users?${params}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    },
  });

  const queryClient = useQueryClient();
  const { data: stats } = useAdminStats();
  const { data: activityLogs, refetch: refetchActivity } = useAdminActivity();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  
  const { data: userBookings, isLoading: bookingsLoading, refetch: refetchBookings } = useQuery({
    queryKey: ['/api/users', viewingUserBookings?.id, 'bookings'],
    queryFn: async () => {
      if (!viewingUserBookings?.id) return [];
      const res = await fetch(`/api/users/${viewingUserBookings.id}/bookings`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!viewingUserBookings?.id,
  });
  
  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      const { userId, ...bookingData } = data;
      return apiRequest('POST', `/api/users/${userId}/bookings`, bookingData);
    },
    onSuccess: () => {
      toast({ title: t('success'), description: t('bookingAdded') });
      setAddBookingOpen(false);
      refetchActivity();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] }); // Refresh users list to update travelCount
      if (viewingUserBookings) {
        refetchBookings();
      }
    },
    onError: () => {
      toast({ title: t('error'), description: 'Failed to create booking', variant: "destructive" });
    }
  });
  
  const deleteBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      return apiRequest('DELETE', `/api/bookings/${bookingId}`);
    },
    onSuccess: () => {
      toast({ title: t('success'), description: t('bookingDeleted') });
      refetchBookings();
      refetchActivity();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] }); // Refresh users list to update travelCount
    },
    onError: () => {
      toast({ title: t('error'), description: 'Failed to delete booking', variant: "destructive" });
    }
  });

  if (currentUser && !currentUser.isAdmin) {
    setLocation("/dashboard");
    return null;
  }

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const openWhatsApp = () => {
    const whatsappNumber = settings?.supportWhatsApp || "1234567890";
    const message = encodeURIComponent("Hello, I need help with Confort Voyage app.");
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: t('error'), description: t('selectImageFile'), variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: t('error'), description: t('imageTooLarge'), variant: "destructive" });
      return;
    }

    setIsUploadingLogo(true);

    try {
      const response = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: `logo-${Date.now()}-${file.name}`,
          size: file.size,
          contentType: file.type,
        }),
      });

      if (!response.ok) throw new Error("Failed to get upload URL");

      const { uploadURL, objectPath } = await response.json();

      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadResponse.ok) throw new Error("Failed to upload file");

      setLogoUrl(objectPath);
      toast({ title: t('success'), description: t('logoUploaded') });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: t('error'), description: t('failedUploadLogo'), variant: "destructive" });
    } finally {
      setIsUploadingLogo(false);
      if (logoInputRef.current) {
        logoInputRef.current.value = '';
      }
    }
  };

  const handleSaveSettings = async () => {
    try {
      await updateSettingsMutation.mutateAsync({
        logoUrl: logoUrl || '',
        supportEmail: supportEmail || '',
        supportWhatsApp: supportWhatsApp || '',
      });
      toast({ title: t('success'), description: t('settingsUpdated') });
      refetchSettings();
    } catch (error: any) {
      toast({ title: t('error'), description: error?.message || t('failedSaveSettings'), variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">{t('adminPanel')}</h1>
          <p className="text-muted-foreground">{t('allUsers')}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalUsers')}</p>
                  <p className="text-3xl font-bold" data-testid="text-total-users">{stats?.totalUsers || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary/20 rounded-xl">
                  <Plane className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalTravels')}</p>
                  <p className="text-3xl font-bold" data-testid="text-total-travels">{stats?.totalTravels || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20 cursor-pointer hover:shadow-md transition-shadow" onClick={openWhatsApp}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <SiWhatsapp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('support')}</p>
                  <p className="text-lg font-semibold flex items-center gap-2">
                    {t('contactViaWhatsApp')}
                    <ExternalLink className="w-4 h-4" />
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-4">
          <div className="overflow-x-auto">
            <TabsList className="inline-flex w-auto min-w-full whitespace-nowrap">
              <TabsTrigger value="users" className="gap-2 flex-shrink-0">
                <Users className="w-4 h-4" />
                {t('allUsers')}
              </TabsTrigger>
              <TabsTrigger value="activity" className="gap-2 flex-shrink-0">
                <History className="w-4 h-4" />
                {t('activityHistory')}
              </TabsTrigger>
              <TabsTrigger value="bookings" className="gap-2 flex-shrink-0" data-testid="tab-bookings">
                <Plane className="w-4 h-4" />
                {t('travelBookings')}
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2 flex-shrink-0" data-testid="tab-settings">
                <Settings className="w-4 h-4" />
                {t('settings')}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="users" className="space-y-4">
            {/* Search and Sort Controls */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder={t('searchUsers')} 
                  className="pl-9 bg-white dark:bg-black/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-users"
                />
              </div>
              <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setSortOrder('desc'); }}>
                <SelectTrigger className="w-48" data-testid="select-sort-by">
                  <SelectValue placeholder={t('sortBy')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">{t('yourScore')}</SelectItem>
                  <SelectItem value="travelCount">{t('yourTravels')}</SelectItem>
                </SelectContent>
              </Select>
              {sortBy && (
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  data-testid="button-toggle-sort"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              {isLoading ? (
                <div className="p-12 text-center text-muted-foreground">{t('loading')}</div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[200px]">{t('user')}</TableHead>
                      <TableHead>{t('email')}</TableHead>
                      <TableHead>{t('phone')}</TableHead>
                      <TableHead className="text-right cursor-pointer" onClick={() => toggleSort('score')}>
                        <div className="flex items-center justify-end gap-1">
                          {t('yourScore')}
                          {sortBy === 'score' && <ArrowUpDown className="w-3 h-3" />}
                        </div>
                      </TableHead>
                      <TableHead className="text-right cursor-pointer" onClick={() => toggleSort('travelCount')}>
                        <div className="flex items-center justify-end gap-1">
                          {t('yourTravels')}
                          {sortBy === 'travelCount' && <ArrowUpDown className="w-3 h-3" />}
                        </div>
                      </TableHead>
                      <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((u: any) => (
                      <TableRow key={u.id} className="hover:bg-muted/20" data-testid={`row-user-${u.id}`}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                              {u.firstName?.[0] || '?'}
                            </div>
                            {u.firstName} {u.lastName} 
                            {u.isAdmin && <ShieldAlert className="w-4 h-4 text-secondary ml-1" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{u.email || '-'}</TableCell>
                        <TableCell className="text-sm">{u.phone || '-'}</TableCell>
                        <TableCell className="text-right font-mono">{u.score || 0}</TableCell>
                        <TableCell className="text-right font-mono">{u.travelCount || 0}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => setEditingUser(u)}
                            className="hover:bg-primary/10 hover:text-primary"
                            data-testid={`button-edit-user-${u.id}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {users?.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                          {t('noUsersFound')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5" />
                  {t('changeHistory')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activityLogs?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {t('noActivityYet')}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activityLogs?.map((log: any) => (
                      <div key={log.id} className="flex items-start gap-4 p-4 bg-muted/30 rounded-lg" data-testid={`activity-log-${log.id}`}>
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Edit2 className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">
                            {log.action === 'updateUser' ? t('actionUpdateUser') : 
                             log.action === 'updateSettings' ? t('actionUpdateSettings') : 
                             log.action === 'addBooking' ? t('actionAddBooking') : log.action}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {log.action === 'updateUser' ? `${t('descriptionUpdateUser')}${log.description ? ` - ${log.description}` : ''}` : 
                             log.action === 'updateSettings' ? t('descriptionUpdateSettings') : 
                             log.action === 'addBooking' ? `${t('descriptionAddBooking')}${log.description ? ` - ${log.description}` : ''}` : log.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(log.createdAt).toLocaleString()}
                          </p>
                          {log.newValues && log.previousValues && (
                            <div className="mt-2 text-xs bg-background p-3 rounded border space-y-1">
                              <strong>{t('changes')}:</strong>
                              <div className="grid gap-1 mt-1">
                                {Object.entries(log.newValues)
                                  .filter(([key, value]) => log.previousValues[key] !== value)
                                  .map(([key, value]) => (
                                    <div key={key} className="flex items-center gap-2">
                                      <span className="text-muted-foreground capitalize">{key}:</span>
                                      <span className="line-through text-muted-foreground">{String(log.previousValues[key] ?? '-')}</span>
                                      <span className="mx-1">→</span>
                                      <span className="font-medium text-primary">{String(value)}</span>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Plane className="w-5 h-5" />
                    {t('travelBookings')}
                  </CardTitle>
                  <CardDescription>
                    {viewingUserBookings 
                      ? `${viewingUserBookings.firstName} ${viewingUserBookings.lastName}` 
                      : t('noUsersFound')}
                  </CardDescription>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Select value={viewingUserBookings?.id || ""} onValueChange={(id) => {
                    const user = users?.find((u: any) => u.id === id);
                    setViewingUserBookings(user || null);
                  }}>
                    <SelectTrigger className="w-48" data-testid="select-user-bookings">
                      <SelectValue placeholder={t('user')} />
                    </SelectTrigger>
                    <SelectContent>
                      {users?.map((u: any) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.firstName} {u.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={() => setAddBookingOpen(true)} data-testid="button-add-booking">
                    <Plus className="w-4 h-4 mr-2" />
                    {t('addBooking')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {!viewingUserBookings ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {t('noUsersFound')}
                  </div>
                ) : bookingsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                    {t('loading')}
                  </div>
                ) : userBookings?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {t('noBookings')}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userBookings?.map((booking: any) => {
                      const departure = new Date(booking.departureAt);
                      const arrival = new Date(booking.arrivalAt);
                      const now = new Date();
                      const hoursUntilDeparture = (departure.getTime() - now.getTime()) / (1000 * 60 * 60);
                      const hoursSinceDeparture = (now.getTime() - departure.getTime()) / (1000 * 60 * 60);
                      
                      let statusLabel = t('scheduled');
                      let statusColor = "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
                      
                      if (now > arrival) {
                        statusLabel = t('completed');
                        statusColor = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
                      } else if (hoursSinceDeparture >= 0 && hoursSinceDeparture < 6) {
                        statusLabel = t('inProgress');
                        statusColor = "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";
                      } else if (hoursUntilDeparture > 0 && hoursUntilDeparture <= 6) {
                        statusLabel = t('nextFlight');
                        statusColor = "bg-primary/10 text-primary";
                      }
                      
                      if (booking.status === 'cancelled') {
                        statusLabel = t('cancelled');
                        statusColor = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
                      }
                      
                      return (
                        <div key={booking.id} className="flex items-start gap-4 p-4 bg-muted/30 rounded-lg" data-testid={`booking-${booking.id}`}>
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Plane className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold">{booking.origin}</span>
                              <span className="text-muted-foreground">→</span>
                              <span className="font-semibold">{booking.destination}</span>
                              <span className={`px-2 py-0.5 rounded-full text-xs ${statusColor}`}>
                                {statusLabel}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {departure.toLocaleDateString()} {departure.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              {booking.flightNumber && (
                                <span>{booking.airline || ''} {booking.flightNumber}</span>
                              )}
                              {booking.seatClass && (
                                <span>{booking.seatClass}</span>
                              )}
                            </div>
                            {booking.notes && (
                              <p className="mt-2 text-sm text-muted-foreground">{booking.notes}</p>
                            )}
                          </div>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => deleteBookingMutation.mutate(booking.id)}
                            disabled={deleteBookingMutation.isPending}
                            data-testid={`button-delete-booking-${booking.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  {t('settings')}
                </CardTitle>
                <CardDescription>
                  {t('settingsDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Image className="w-4 h-4" />
                    {t('logo')}
                  </Label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      ref={logoInputRef}
                      onChange={handleLogoUpload}
                      accept="image/*"
                      className="hidden"
                      data-testid="input-logo-file"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={isUploadingLogo}
                      data-testid="button-upload-logo"
                    >
                      {isUploadingLogo ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 mr-2" />
                      )}
                      {isUploadingLogo ? t('uploading') : t('uploadLogo')}
                    </Button>
                    {logoUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setLogoUrl('')}
                        data-testid="button-remove-logo"
                      >
                        {t('remove')}
                      </Button>
                    )}
                  </div>
                  {logoUrl && (
                    <div className="mt-2 p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-2">{t('currentLogo')}</p>
                      <img 
                        src={logoUrl} 
                        alt="Logo preview" 
                        className="h-12 w-auto object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supportEmail" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {t('email')} ({t('support')})
                  </Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    placeholder="support@example.com"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    data-testid="input-support-email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supportWhatsApp" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {t('whatsapp')} ({t('support')})
                  </Label>
                  <Input
                    id="supportWhatsApp"
                    placeholder="+1234567890"
                    value={supportWhatsApp}
                    onChange={(e) => setSupportWhatsApp(e.target.value)}
                    data-testid="input-support-whatsapp"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('whatsappHint')}
                  </p>
                </div>

                <Button 
                  onClick={handleSaveSettings} 
                  disabled={updateSettingsMutation.isPending}
                  className="w-full sm:w-auto"
                  data-testid="button-save-settings"
                >
                  {updateSettingsMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {t('saveChanges')}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <EditUserDialog 
          user={editingUser} 
          isOpen={!!editingUser} 
          onClose={() => setEditingUser(null)}
          onUpdate={(data) => {
            const cleanData = {
              ...data,
              email: data.email || undefined,
              phone: data.phone || undefined,
              firstName: data.firstName || undefined,
              lastName: data.lastName || undefined,
            };
            updateUser({ id: editingUser.id, ...cleanData }, {
              onSuccess: () => {
                toast({ title: t('success'), description: t('userUpdated') });
                setEditingUser(null);
                refetch();
                refetchActivity();
                queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
              },
              onError: () => toast({ title: t('error'), description: t('updateFailed'), variant: "destructive" })
            });
          }}
          isPending={isUpdating}
        />
        
        <AddBookingDialog 
          isOpen={addBookingOpen}
          onClose={() => setAddBookingOpen(false)}
          users={users || []}
          selectedUserId={selectedUserForBooking || viewingUserBookings?.id}
          onSubmit={(data) => createBookingMutation.mutate(data)}
          isPending={createBookingMutation.isPending}
        />
      </div>
    </Layout>
  );
}

function EditUserDialog({ user, isOpen, onClose, onUpdate, isPending }: { 
  user: any; 
  isOpen: boolean; 
  onClose: () => void; 
  onUpdate: (data: UpdateFormValues) => void; 
  isPending: boolean;
}) {
  const { t } = useLanguage();
  
  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    values: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      score: user?.score || 0,
      travelCount: user?.travelCount || 0,
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('updateUser')}</DialogTitle>
          <DialogDescription>
            {t('editUserInfo')} - {user?.firstName} {user?.lastName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onUpdate)} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('firstName')}</label>
              <Input {...form.register("firstName")} data-testid="input-edit-firstname" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('lastName')}</label>
              <Input {...form.register("lastName")} data-testid="input-edit-lastname" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('email')}</label>
            <Input type="email" {...form.register("email")} data-testid="input-edit-email" />
            {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('phone')}</label>
            <Input type="tel" {...form.register("phone")} placeholder="+1234567890" data-testid="input-edit-phone" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('yourScore')}</label>
              <Input type="number" {...form.register("score")} data-testid="input-edit-score" />
              {form.formState.errors.score && <p className="text-xs text-destructive">{form.formState.errors.score.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('yourTravels')}</label>
              <Input type="number" {...form.register("travelCount")} data-testid="input-edit-travels" />
              {form.formState.errors.travelCount && <p className="text-xs text-destructive">{form.formState.errors.travelCount.message}</p>}
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>{t('cancel')}</Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-user">
              {isPending ? t('loading') : t('saveChanges')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddBookingDialog({ 
  isOpen, 
  onClose, 
  users, 
  selectedUserId,
  onSubmit, 
  isPending 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  users: any[];
  selectedUserId?: string;
  onSubmit: (data: BookingFormValues) => void; 
  isPending: boolean;
}) {
  const { t } = useLanguage();
  
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      userId: selectedUserId || '',
      origin: '',
      destination: '',
      departureAt: '',
      arrivalAt: '',
      airline: '',
      flightNumber: '',
      bookingReference: '',
      seatClass: '',
      notes: '',
    }
  });

  useEffect(() => {
    if (selectedUserId) {
      form.setValue('userId', selectedUserId);
    }
  }, [selectedUserId, form]);

  useEffect(() => {
    if (!isOpen) {
      form.reset({
        userId: selectedUserId || '',
        origin: '',
        destination: '',
        departureAt: '',
        arrivalAt: '',
        airline: '',
        flightNumber: '',
        bookingReference: '',
        seatClass: '',
        notes: '',
      });
    }
  }, [isOpen, selectedUserId, form]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('addBooking')}</DialogTitle>
          <DialogDescription>
            {t('travelBookings')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('user')}</label>
            <Select 
              value={form.watch('userId')} 
              onValueChange={(val) => form.setValue('userId', val)}
            >
              <SelectTrigger data-testid="select-booking-user">
                <SelectValue placeholder={t('user')} />
              </SelectTrigger>
              <SelectContent>
                {users.map((u: any) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.firstName} {u.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.userId && (
              <p className="text-xs text-destructive">{form.formState.errors.userId.message}</p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('origin')}</label>
              <Input {...form.register("origin")} placeholder="Paris CDG" data-testid="input-booking-origin" />
              {form.formState.errors.origin && (
                <p className="text-xs text-destructive">{form.formState.errors.origin.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('destination')}</label>
              <Input {...form.register("destination")} placeholder="New York JFK" data-testid="input-booking-destination" />
              {form.formState.errors.destination && (
                <p className="text-xs text-destructive">{form.formState.errors.destination.message}</p>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('departureAt')}</label>
              <Input 
                type="datetime-local" 
                {...form.register("departureAt")} 
                data-testid="input-booking-departure"
              />
              {form.formState.errors.departureAt && (
                <p className="text-xs text-destructive">{form.formState.errors.departureAt.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('arrivalAt')}</label>
              <Input 
                type="datetime-local" 
                {...form.register("arrivalAt")} 
                data-testid="input-booking-arrival"
              />
              {form.formState.errors.arrivalAt && (
                <p className="text-xs text-destructive">{form.formState.errors.arrivalAt.message}</p>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('airline')}</label>
              <Input {...form.register("airline")} placeholder="Air France" data-testid="input-booking-airline" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('flightNumber')}</label>
              <Input {...form.register("flightNumber")} placeholder="AF123" data-testid="input-booking-flight" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('bookingReference')}</label>
              <Input {...form.register("bookingReference")} placeholder="ABC123" data-testid="input-booking-reference" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('seatClass')}</label>
              <Input {...form.register("seatClass")} placeholder="Business" data-testid="input-booking-class" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('notes')}</label>
            <Input {...form.register("notes")} placeholder="" data-testid="input-booking-notes" />
          </div>
          
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>{t('cancel')}</Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-booking">
              {isPending ? t('loading') : t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
