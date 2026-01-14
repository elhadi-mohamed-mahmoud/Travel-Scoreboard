import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/language-context";
import { useAppSettings } from "@/hooks/use-app-settings";
import { 
  LayoutDashboard, 
  Shield, 
  LifeBuoy, 
  LogOut, 
  Menu,
  X,
  Map,
  User as UserIcon
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Avatar, AvatarImage, AvatarFallback } from "./avatar";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { settings } = useAppSettings();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location === path;

  const navItems = [
    { label: t('dashboard'), path: "/dashboard", icon: LayoutDashboard },
    { label: t('support'), path: "/support", icon: LifeBuoy },
    ...(user?.isAdmin ? [{ label: t('adminPanel'), path: "/admin", icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full glass border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center relative">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center gap-2">
              {settings?.logoUrl ? (
                <img 
                  src={settings.logoUrl} 
                  alt="Confort Voyage" 
                  className="h-8 w-auto object-contain"
                  data-testid="img-app-logo"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  <Map className="w-5 h-5" />
                </div>
              )}
              <span className="font-display font-bold text-xl tracking-tight hidden sm:block">
                Confort <span className="text-primary">Voyage</span>
              </span>
            </div>

            {/* Mobile Center Title */}
            <div className="md:hidden absolute left-1/2 transform -translate-x-1/2">
              <span className="font-display font-bold text-lg tracking-tight">
                Confort <span className="text-primary">Voyage</span>
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link key={item.path} href={item.path}>
                  <div className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer rounded-md",
                    isActive(item.path)
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </div>
                </Link>
              ))}
            </div>

            {/* User Profile / Mobile Toggle */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3 pl-4 border-l border-border/50">
                <div className="text-right">
                  <p className="text-sm font-semibold leading-none">{user?.firstName || t('user')}</p>
                  <p className="text-xs text-muted-foreground mt-1">{user?.isAdmin ? t('admin') : t('user')}</p>
                </div>
                <Avatar className="h-9 w-9 border-2 border-background ring-2 ring-primary/10">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {user?.firstName?.[0] || <UserIcon className="w-4 h-4" />}
                  </AvatarFallback>
                </Avatar>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => logout()}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>

              {/* Mobile Menu Button */}
              <button 
                className="md:hidden p-2 rounded-lg text-foreground hover:bg-muted transition-colors"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden glass border-b border-border/40 animate-accordion-down">
            <div className="px-4 py-3 space-y-2">
              <div className="flex items-center gap-3 px-3 py-3 mb-4 bg-muted/30 rounded-lg">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback>{user?.firstName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              
              {navItems.map((item) => (
                <Link key={item.path} href={item.path}>
                  <div 
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 text-base font-medium rounded-lg cursor-pointer transition-colors",
                      isActive(item.path)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                </Link>
              ))}
              
              <div className="pt-2 mt-2 border-t border-border/50">
                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-3 px-3 py-3 text-base font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  {t('logout')}
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {children}
      </main>
    </div>
  );
}
