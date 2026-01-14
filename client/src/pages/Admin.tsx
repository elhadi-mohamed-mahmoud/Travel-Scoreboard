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
import { ShieldAlert, Search, Edit2, Users, Plane, History, ArrowUpDown, ExternalLink, Settings, Image, Mail, Phone, Save, Loader2, Upload } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SiWhatsapp } from "react-icons/si";
import { useAppSettings, useUpdateAppSettings } from "@/hooks/use-app-settings";

const updateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  score: z.coerce.number().min(0, "Score must be positive"),
  travelCount: z.coerce.number().min(0, "Count must be positive"),
});

type UpdateFormValues = z.infer<typeof updateSchema>;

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
                             log.action === 'updateSettings' ? t('actionUpdateSettings') : log.action}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {log.action === 'updateUser' ? `${t('descriptionUpdateUser')}${log.description ? ` - ${log.description}` : ''}` : 
                             log.action === 'updateSettings' ? t('descriptionUpdateSettings') : log.description}</p>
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
