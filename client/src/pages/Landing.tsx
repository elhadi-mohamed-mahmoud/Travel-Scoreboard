import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Map, Trophy, Users, ChevronRight, Globe, Plane, Mail, Phone, ArrowLeft } from "lucide-react";
import { useAuth, useSendOtp, useVerifyOtp } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/language-context";
import { useToast } from "@/hooks/use-toast";
import type { Language } from "@shared/i18n";

type AuthStep = 'welcome' | 'method' | 'input' | 'verify' | 'name';

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const [_, setLocation] = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const [step, setStep] = useState<AuthStep>('welcome');
  const [authMethod, setAuthMethod] = useState<'email' | 'whatsapp'>('email');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedLang, setSelectedLang] = useState<Language>(language);

  const sendOtpMutation = useSendOtp();
  const verifyOtpMutation = useVerifyOtp();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  const handleSendOtp = async () => {
    if (!identifier) {
      toast({ title: "Error", description: authMethod === 'email' ? "Please enter your email" : "Please enter your phone number", variant: "destructive" });
      return;
    }

    try {
      const result = await sendOtpMutation.mutateAsync({ 
        identifier, 
        type: authMethod,
        language: selectedLang 
      });
      
      if (result.success) {
        toast({ title: t('codeSent'), description: result.message });
        setStep('verify');
        
        // In development, show the code
        if (result.code) {
          console.log('Dev mode - OTP code:', result.code);
        }
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to send code", variant: "destructive" });
    }
  };

  const handleVerifyOtp = async () => {
    if (!code || code.length !== 6) {
      toast({ title: "Error", description: "Please enter the 6-digit code", variant: "destructive" });
      return;
    }

    try {
      const result = await verifyOtpMutation.mutateAsync({ 
        identifier, 
        code,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        language: selectedLang
      });
      
      if (result.success) {
        setLanguage(selectedLang);
        setLocation("/dashboard");
      }
    } catch (error: any) {
      toast({ title: t('invalidCode'), description: error.message || "Please try again", variant: "destructive" });
    }
  };

  if (isLoading) return null;

  // Welcome/Language selection screen
  if (step === 'welcome') {
    return (
      <div className="min-h-screen flex flex-col bg-background font-sans overflow-hidden">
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
        </header>

        <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md space-y-8 text-center">
            <div className="space-y-4">
              <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight text-foreground tracking-tight">
                {t('welcome')}
              </h1>
              <p className="text-lg text-muted-foreground">
                {t('tagline')}
              </p>
            </div>

            <Card className="border-border/60 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Globe className="w-5 h-5 text-primary" />
                  {t('selectLanguage')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={selectedLang} onValueChange={(v) => setSelectedLang(v as Language)}>
                  <SelectTrigger data-testid="select-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  onClick={() => {
                    setLanguage(selectedLang);
                    setStep('method');
                  }}
                  className="w-full h-12 text-lg rounded-full"
                  data-testid="button-get-started"
                >
                  {t('getStarted')}
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </CardContent>
            </Card>

            <div className="pt-8 flex items-center justify-center gap-8 text-muted-foreground">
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
        </main>
      </div>
    );
  }

  // Method selection
  if (step === 'method') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              <Map className="w-7 h-7" />
            </div>
            <CardTitle className="text-2xl">{t('login')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => { setAuthMethod('email'); setStep('input'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-login-email"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              {t('loginWithEmail')}
            </Button>

            <Button
              onClick={() => { setAuthMethod('whatsapp'); setStep('input'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-login-whatsapp"
            >
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Phone className="w-5 h-5 text-green-600" />
              </div>
              {t('loginWithWhatsApp')}
            </Button>

            <Button
              variant="ghost"
              onClick={() => setStep('welcome')}
              className="w-full mt-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Input identifier
  if (step === 'input') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              {authMethod === 'email' ? <Mail className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
            </div>
            <CardTitle className="text-2xl">
              {authMethod === 'email' ? t('email') : t('whatsapp')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                type={authMethod === 'email' ? 'email' : 'tel'}
                placeholder={authMethod === 'email' ? t('enterEmail') : t('enterPhone')}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-12 text-lg"
                data-testid="input-identifier"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">{t('firstName')}</label>
                <Input
                  placeholder={t('firstName')}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  data-testid="input-firstname"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">{t('lastName')}</label>
                <Input
                  placeholder={t('lastName')}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  data-testid="input-lastname"
                />
              </div>
            </div>

            <Button
              onClick={handleSendOtp}
              disabled={sendOtpMutation.isPending}
              className="w-full h-12 text-lg"
              data-testid="button-send-code"
            >
              {sendOtpMutation.isPending ? t('loading') : t('sendCode')}
            </Button>

            <Button
              variant="ghost"
              onClick={() => setStep('method')}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Verify OTP
  if (step === 'verify') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              <Trophy className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl">{t('verifyCode')}</CardTitle>
            <p className="text-muted-foreground text-sm mt-2">
              {t('enterCode')}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="text"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="h-14 text-2xl text-center tracking-[0.5em] font-mono"
              maxLength={6}
              data-testid="input-otp-code"
            />

            <Button
              onClick={handleVerifyOtp}
              disabled={verifyOtpMutation.isPending || code.length !== 6}
              className="w-full h-12 text-lg"
              data-testid="button-verify-code"
            >
              {verifyOtpMutation.isPending ? t('loading') : t('verifyCode')}
            </Button>

            <Button
              variant="ghost"
              onClick={() => { setCode(''); setStep('input'); }}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
