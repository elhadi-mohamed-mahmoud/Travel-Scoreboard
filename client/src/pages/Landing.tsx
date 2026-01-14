import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Map, Trophy, Users, ChevronRight, Globe, Plane } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const [_, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans overflow-hidden">
      {/* Decorative background elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
      </div>

      <header className="relative z-10 w-full px-6 py-6 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Map className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">
            Travel<span className="text-primary">Score</span>
          </span>
        </div>
        
        <a href="/api/login">
          <Button variant="ghost" className="font-medium">Sign In</Button>
        </a>
      </header>

      <main className="relative z-10 flex-grow flex flex-col justify-center px-6 pb-12 lg:pb-0">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          <div className="space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium border border-secondary/20 animate-in fade-in slide-in-from-bottom-3 duration-500">
                <Globe className="w-4 h-4 mr-2" />
                Explore the world, track your journey
              </div>
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-foreground tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                Turn your travels into <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">points & rewards.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200">
                Track every destination, compete with friends, and climb the global leaderboard. Your passport is your scorecard.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
              <a href="/api/login" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-14 px-8 text-lg rounded-full bg-gradient-to-r from-primary to-blue-600 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 transition-all">
                  Start Your Journey
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full border-2">
                View Leaderboard
              </Button>
            </div>

            <div className="pt-8 flex items-center justify-center lg:justify-start gap-8 text-muted-foreground animate-in fade-in duration-1000 delay-500">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">10k+</span> Travelers
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-secondary" />
                <span className="font-semibold text-foreground">50k+</span> Trips
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
            {/* Abstract visual representation of dashboard/travel */}
            <div className="relative z-10 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl shadow-primary/10 border border-border/50 p-6 rotate-3 hover:rotate-0 transition-all duration-500 ease-out-back">
              {/* Fake dashboard content */}
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <div className="space-y-1">
                    <div className="h-2 w-24 bg-muted rounded-full" />
                    <div className="h-4 w-40 bg-foreground/10 rounded-full" />
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                    <div className="h-8 w-8 rounded-lg bg-primary/20 mb-3" />
                    <div className="h-3 w-16 bg-foreground/10 rounded-full mb-2" />
                    <div className="h-6 w-24 bg-foreground/20 rounded-full" />
                  </div>
                  <div className="p-4 rounded-2xl bg-secondary/5 border border-secondary/10">
                    <div className="h-8 w-8 rounded-lg bg-secondary/20 mb-3" />
                    <div className="h-3 w-16 bg-foreground/10 rounded-full mb-2" />
                    <div className="h-6 w-24 bg-foreground/20 rounded-full" />
                  </div>
                </div>

                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-muted/30">
                      <div className="h-10 w-10 rounded-lg bg-muted" />
                      <div className="space-y-1 flex-1">
                        <div className="h-3 w-32 bg-foreground/10 rounded-full" />
                        <div className="h-2 w-20 bg-muted-foreground/20 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Background blob behind card */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-full blur-3xl z-0" />
          </div>
        </div>
      </main>
    </div>
  );
}
