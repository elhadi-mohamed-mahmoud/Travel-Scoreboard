import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/hooks/use-users";
import { useLanguage } from "@/lib/language-context";
import { Layout } from "@/components/ui/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Trophy, 
  MapPin, 
  Plane, 
  User as UserIcon, 
  Settings,
  TrendingUp,
  Upload,
  Camera,
  Calendar,
  Clock,
  CheckCircle
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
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

  const { data: bookings } = useQuery({
    queryKey: ['/api/me/bookings'],
    queryFn: async () => {
      const res = await fetch('/api/me/bookings', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!user,
  });

  const categorizedBookings = (() => {
    if (!bookings || bookings.length === 0) return { next: [], ongoing: [], past: [], upcoming: [] };
    
    const now = new Date();
    const next: any[] = [];
    const ongoing: any[] = [];
    const past: any[] = [];
    const upcoming: any[] = [];
    
    bookings.forEach((booking: any) => {
      if (booking.status === 'cancelled') return;
      
      const departure = new Date(booking.departureAt);
      const arrival = new Date(booking.arrivalAt);
      const hoursUntilDeparture = (departure.getTime() - now.getTime()) / (1000 * 60 * 60);
      const hoursSinceDeparture = (now.getTime() - departure.getTime()) / (1000 * 60 * 60);
      
      if (now > arrival) {
        past.push(booking);
      } else if (hoursSinceDeparture >= 0 && hoursSinceDeparture < 6) {
        ongoing.push(booking);
      } else if (hoursUntilDeparture > 0 && hoursUntilDeparture <= 6) {
        next.push(booking);
      } else if (hoursUntilDeparture > 6) {
        upcoming.push(booking);
      }
    });
    
    return { 
      next: next.sort((a, b) => new Date(a.departureAt).getTime() - new Date(b.departureAt).getTime()),
      ongoing: ongoing.sort((a, b) => new Date(a.departureAt).getTime() - new Date(b.departureAt).getTime()),
      past: past.sort((a, b) => new Date(b.departureAt).getTime() - new Date(a.departureAt).getTime()).slice(0, 3),
      upcoming: upcoming.sort((a, b) => new Date(a.departureAt).getTime() - new Date(b.departureAt).getTime()).slice(0, 3),
    };
  })();

  // Calculate actual travel count from bookings (excluding cancelled)
  const travelCount = bookings ? bookings.filter((booking: any) => booking.status !== 'cancelled').length : 0;

  const hasTrips = categorizedBookings.next.length > 0 || 
                   categorizedBookings.ongoing.length > 0 || 
                   categorizedBookings.upcoming.length > 0 || 
                   categorizedBookings.past.length > 0;

  useEffect(() => {
    if (user?.language) {
      syncWithUser(user.language as Language);
    }
  }, [user?.language, syncWithUser]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: t('error'), description: t('selectImageFile'), variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: t('error'), description: t('imageTooLarge'), variant: "destructive" });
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
            toast({ title: t('error'), description: t('failedUpdateProfile'), variant: "destructive" });
          }
        }
      );
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: t('error'), description: t('failedUploadImage'), variant: "destructive" });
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
                {travelCount}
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

        {/* Travel Trips Section */}
        <div className="pt-6 space-y-6">
          <h2 className="text-xl font-bold font-display">{t('myTrips')}</h2>
          
          {!hasTrips ? (
            <Card className="border-border/60 bg-white/50 dark:bg-black/20 backdrop-blur-sm">
              <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{t('noBookings')}</p>
                  <p className="text-sm">{t('tagline')}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Next Flight - Departing within 6h */}
              {categorizedBookings.next.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {t('nextFlight')}
                  </h3>
                  {categorizedBookings.next.map((booking: any) => (
                    <TripCard key={booking.id} booking={booking} highlight="next" t={t} />
                  ))}
                </div>
              )}

              {/* Ongoing Flight - Departed <6h ago */}
              {categorizedBookings.ongoing.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                    <Plane className="w-4 h-4" />
                    {t('ongoingFlight')}
                  </h3>
                  {categorizedBookings.ongoing.map((booking: any) => (
                    <TripCard key={booking.id} booking={booking} highlight="ongoing" t={t} />
                  ))}
                </div>
              )}

              {/* Upcoming Trips */}
              {categorizedBookings.upcoming.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {t('upcomingTrips')}
                  </h3>
                  {categorizedBookings.upcoming.map((booking: any) => (
                    <TripCard key={booking.id} booking={booking} highlight="upcoming" t={t} />
                  ))}
                </div>
              )}

              {/* Past Trips */}
              {categorizedBookings.past.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {t('pastTrips')}
                  </h3>
                  {categorizedBookings.past.map((booking: any) => (
                    <TripCard key={booking.id} booking={booking} highlight="past" t={t} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function TripCard({ booking, highlight, t }: { booking: any; highlight: 'next' | 'ongoing' | 'upcoming' | 'past'; t: (key: any) => string }) {
  const departure = new Date(booking.departureAt);
  const arrival = new Date(booking.arrivalAt);
  const now = new Date();
  
  const hoursUntil = (departure.getTime() - now.getTime()) / (1000 * 60 * 60);
  const minutesUntil = (departure.getTime() - now.getTime()) / (1000 * 60);
  
  let timeDisplay = '';
  if (highlight === 'next') {
    if (hoursUntil >= 1) {
      timeDisplay = `${t('departsIn')} ${Math.floor(hoursUntil)}h ${Math.floor((hoursUntil % 1) * 60)}min`;
    } else {
      timeDisplay = `${t('departsIn')} ${Math.floor(minutesUntil)} min`;
    }
  } else if (highlight === 'ongoing') {
    const hoursSince = -hoursUntil;
    if (hoursSince >= 1) {
      timeDisplay = `${t('departedAgo')} ${Math.floor(hoursSince)}h`;
    } else {
      timeDisplay = `${t('departedAgo')} ${Math.floor(-minutesUntil)} min`;
    }
  }
  
  const borderClass = {
    next: 'border-l-4 border-l-primary',
    ongoing: 'border-l-4 border-l-amber-500',
    upcoming: 'border-l-4 border-l-muted-foreground/30',
    past: 'border-l-4 border-l-green-500/50 opacity-75',
  }[highlight];
  
  const bgClass = {
    next: 'bg-primary/5',
    ongoing: 'bg-amber-500/5',
    upcoming: 'bg-background',
    past: 'bg-muted/30',
  }[highlight];

  return (
    <Card className={`${borderClass} ${bgClass} overflow-hidden`} data-testid={`trip-card-${booking.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${highlight === 'next' ? 'bg-primary/10' : highlight === 'ongoing' ? 'bg-amber-500/10' : 'bg-muted'}`}>
              <Plane className={`w-5 h-5 ${highlight === 'next' ? 'text-primary' : highlight === 'ongoing' ? 'text-amber-600' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <span>{booking.origin}</span>
                <span className="text-muted-foreground">→</span>
                <span>{booking.destination}</span>
              </div>
              <div className="text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
                <span>{departure.toLocaleDateString()} {departure.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {booking.flightNumber && (
                  <>
                    <span className="text-muted-foreground/50">•</span>
                    <span>{booking.airline || ''} {booking.flightNumber}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          {timeDisplay && (
            <div className={`text-sm font-medium px-3 py-1 rounded-full ${
              highlight === 'next' ? 'bg-primary/10 text-primary' : 
              highlight === 'ongoing' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : ''
            }`}>
              {timeDisplay}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
