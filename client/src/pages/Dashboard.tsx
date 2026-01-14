import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/hooks/use-users";
import { useLanguage } from "@/lib/language-context";
import { Layout } from "@/components/ui/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Trophy, 
  MapPin, 
  Plane, 
  User as UserIcon, 
  Settings,
  TrendingUp,
  Upload,
  Camera
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import type { Language } from "@shared/i18n";

export default function Dashboard() {
  const { user, refetch } = useAuth();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { toast } = useToast();
  const { t, syncWithUser } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.language) {
      syncWithUser(user.language as Language);
    }
  }, [user?.language, syncWithUser]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Error", description: "Image must be less than 5MB", variant: "destructive" });
      return;
    }

    setIsUploading(true);

    try {
      const response = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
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

      updateUser(
        { id: user.id, profileImageUrl: objectPath },
        {
          onSuccess: () => {
            toast({ title: t('profileUpdated'), description: t('profileUpdated') });
            setIsEditOpen(false);
            refetch();
          },
          onError: () => {
            toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
          }
        }
      );
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: "Error", description: "Failed to upload image", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-8">
        
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              {t('welcomeBack')}, {user.firstName || t('dashboard')}!
            </h1>
            <p className="text-muted-foreground mt-1">{t('tagline')}</p>
          </div>
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 bg-background border-border/60 shadow-sm" data-testid="button-edit-profile">
                <Settings className="w-4 h-4" />
                {t('editProfile')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t('editProfile')}</DialogTitle>
                <DialogDescription>{t('updateProfile')}</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full border-4 border-primary/10 overflow-hidden bg-muted">
                      {user.profileImageUrl ? (
                        <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <UserIcon className="w-10 h-10" />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                      data-testid="button-upload-photo"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-file-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="gap-2"
                    data-testid="button-choose-photo"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? t('loading') : t('updateProfile')}
                  </Button>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>{t('cancel')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Travel Score Card */}
          <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-primary to-primary/80 text-white shadow-xl shadow-primary/25 group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Trophy className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-primary-foreground/80 mb-2">
                <Trophy className="w-5 h-5" />
                <span className="font-medium">{t('yourScore')}</span>
              </div>
              <div className="text-5xl font-display font-bold tracking-tight" data-testid="text-travel-score">
                {user.score || 0}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-white/90 bg-white/10 w-fit px-3 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                <span>Top 5%</span>
              </div>
            </div>
          </div>

          {/* Travel Count Card */}
          <div className="relative overflow-hidden rounded-2xl p-6 bg-white dark:bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 text-muted-foreground/10">
              <Plane className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Plane className="w-5 h-5" />
                <span className="font-medium">{t('yourTravels')}</span>
              </div>
              <div className="text-5xl font-display font-bold text-foreground tracking-tight" data-testid="text-travel-count">
                {user.travelCount || 0}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {t('tagline')}
              </p>
            </div>
          </div>

          {/* Profile Card */}
          <div className="relative overflow-hidden rounded-2xl p-6 bg-white dark:bg-card border border-border shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full border-4 border-primary/10 overflow-hidden mb-4 shadow-inner bg-muted">
              {user.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <UserIcon className="w-10 h-10" />
                </div>
              )}
            </div>
            <h3 className="text-xl font-bold font-display">{user.firstName} {user.lastName}</h3>
            <p className="text-muted-foreground text-sm mb-4">{user.email || user.phone}</p>
            <div className="w-full mt-auto pt-4 border-t border-border/50 grid grid-cols-2 gap-4">
              <div className="text-center">
                <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">{t('role')}</span>
                <span className="font-medium">{user.isAdmin ? t('admin') : t('user')}</span>
              </div>
              <div className="text-center">
                <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">{t('language')}</span>
                <span className="font-medium">{user.language?.toUpperCase() || 'EN'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="pt-6">
          <h2 className="text-xl font-bold font-display mb-4">{t('recentActivity')}</h2>
          <Card className="border-border/60 bg-white/50 dark:bg-black/20 backdrop-blur-sm">
            <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <MapPin className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">{t('noTrips')}</p>
                <p className="text-sm">{t('tagline')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
