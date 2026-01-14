import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/hooks/use-users";
import { useLanguage } from "@/lib/language-context";
import { Layout } from "@/components/ui/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Trophy, 
  MapPin, 
  Plane, 
  User as UserIcon, 
  Settings,
  TrendingUp 
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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

const profileSchema = z.object({
  profileImageUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Dashboard() {
  const { user } = useAuth();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { toast } = useToast();
  const { t, syncWithUser } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    if (user?.language) {
      syncWithUser(user.language as Language);
    }
  }, [user?.language, syncWithUser]);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      profileImageUrl: user?.profileImageUrl || "",
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    if (!user) return;
    updateUser(
      { id: user.id, profileImageUrl: data.profileImageUrl || undefined },
      {
        onSuccess: () => {
          toast({ title: t('profileUpdated'), description: t('profileUpdated') });
          setIsEditOpen(false);
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
        }
      }
    );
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
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <div className="space-y-2">
                  <label htmlFor="url" className="text-sm font-medium">Image URL</label>
                  <Input 
                    id="url" 
                    placeholder="https://example.com/avatar.jpg" 
                    {...form.register("profileImageUrl")}
                    data-testid="input-profile-image"
                  />
                  {form.formState.errors.profileImageUrl && (
                    <p className="text-sm text-destructive">{form.formState.errors.profileImageUrl.message}</p>
                  )}
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>{t('cancel')}</Button>
                  <Button type="submit" disabled={isUpdating} data-testid="button-save-profile">
                    {isUpdating ? t('loading') : t('saveChanges')}
                  </Button>
                </DialogFooter>
              </form>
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
