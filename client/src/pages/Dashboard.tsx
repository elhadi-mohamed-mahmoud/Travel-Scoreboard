import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/hooks/use-users";
import { Layout } from "@/components/ui/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Trophy, 
  MapPin, 
  Plane, 
  User as UserIcon, 
  Camera, 
  Settings,
  TrendingUp 
} from "lucide-react";
import { useState } from "react";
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

const profileSchema = z.object({
  profileImageUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Dashboard() {
  const { user } = useAuth();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);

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
          toast({ title: "Profile updated", description: "Your profile image has been updated successfully." });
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
              Hello, {user.firstName || 'Traveler'}! 👋
            </h1>
            <p className="text-muted-foreground mt-1">Ready for your next adventure?</p>
          </div>
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 bg-background border-border/60 shadow-sm">
                <Settings className="w-4 h-4" />
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>Update your profile picture URL here.</DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <div className="space-y-2">
                  <label htmlFor="url" className="text-sm font-medium">Image URL</label>
                  <Input 
                    id="url" 
                    placeholder="https://example.com/avatar.jpg" 
                    {...form.register("profileImageUrl")} 
                  />
                  {form.formState.errors.profileImageUrl && (
                    <p className="text-sm text-destructive">{form.formState.errors.profileImageUrl.message}</p>
                  )}
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isUpdating}>
                    {isUpdating ? "Saving..." : "Save Changes"}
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
                <span className="font-medium">Travel Score</span>
              </div>
              <div className="text-5xl font-display font-bold tracking-tight">
                {user.score || 0}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-white/90 bg-white/10 w-fit px-3 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                <span>Top 5% of travelers</span>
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
                <span className="font-medium">Total Trips</span>
              </div>
              <div className="text-5xl font-display font-bold text-foreground tracking-tight">
                {user.travelCount || 0}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Keep exploring to increase your count!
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
            <p className="text-muted-foreground text-sm mb-4">{user.email}</p>
            <div className="w-full mt-auto pt-4 border-t border-border/50 grid grid-cols-2 gap-4">
              <div className="text-center">
                <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">Role</span>
                <span className="font-medium">{user.isAdmin ? 'Admin' : 'User'}</span>
              </div>
              <div className="text-center">
                <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">Joined</span>
                <span className="font-medium">2024</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="pt-6">
          <h2 className="text-xl font-bold font-display mb-4">Recent Activity</h2>
          <Card className="border-border/60 bg-white/50 dark:bg-black/20 backdrop-blur-sm">
            <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <MapPin className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">No recent trips logged</p>
                <p className="text-sm">Your travel history will appear here once you start logging trips.</p>
              </div>
              <Button variant="outline" className="mt-2" disabled>Log a Trip (Coming Soon)</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
