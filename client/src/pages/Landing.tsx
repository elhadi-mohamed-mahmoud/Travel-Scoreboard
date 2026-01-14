import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Map, Trophy, Users, ChevronRight, Globe, Plane, Mail, Phone, ArrowLeft, UserPlus, LogIn } from "lucide-react";
import { useAuth, useSendOtp, useVerifyOtp } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/language-context";
import { useToast } from "@/hooks/use-toast";
import { useAppSettings } from "@/hooks/use-app-settings";
import type { Language } from "@shared/i18n";

type AuthStep = 'welcome' | 'choose-flow' | 'method' | 'register-input' | 'login-input' | 'verify';
type AuthFlow = 'login' | 'register';

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const [_, setLocation] = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();
  const { settings } = useAppSettings();

  const [step, setStep] = useState<AuthStep>('welcome');
  const [authFlow, setAuthFlow] = useState<AuthFlow>('login');
  const [authMethod, setAuthMethod] = useState<'email' | 'whatsapp'>('email');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sendOtpMutation = useSendOtp();
  const verifyOtpMutation = useVerifyOtp();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  const validateRegistration = () => {
    const newErrors: Record<string, string> = {};
    if (!identifier) {
      newErrors.identifier = t('requiredField');
    }
    if (!firstName.trim()) {
      newErrors.firstName = t('requiredField');
    }
    if (!lastName.trim()) {
      newErrors.lastName = t('requiredField');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateLogin = () => {
    const newErrors: Record<string, string> = {};
    if (!identifier) {
      newErrors.identifier = t('requiredField');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOtp = async () => {
    const isValid = authFlow === 'register' ? validateRegistration() : validateLogin();
    if (!isValid) return;

    try {
      const result = await sendOtpMutation.mutateAsync({ 
        identifier, 
        type: authMethod,
        flow: authFlow,
        language: selectedLang 
      });
      
      if (result.success) {
        toast({ title: t('codeSent'), description: result.message });
        setStep('verify');
        
        if (result.code) {
          console.log('Dev mode - OTP code:', result.code);
        }
      }
    } catch (error: any) {
      const errorMessage = error.message?.includes('not found') 
        ? t('accountNotFound')
        : error.message?.includes('already exists')
        ? t('accountExists')
        : error.message || "Failed to send code";
      toast({ title: t('error'), description: errorMessage, variant: "destructive" });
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
        flow: authFlow,
        firstName: authFlow === 'register' ? firstName : undefined,
        lastName: authFlow === 'register' ? lastName : undefined,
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

  const resetForm = () => {
    setIdentifier('');
    setFirstName('');
    setLastName('');
    setCode('');
    setErrors({});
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
            {settings?.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt="Confort Voyage" 
                className="h-10 w-auto object-contain"
                data-testid="img-landing-logo"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Map className="w-6 h-6" />
              </div>
            )}
            <span className="font-display font-bold text-2xl tracking-tight">
              Confort <span className="text-primary">Voyage</span>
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
                    setStep('choose-flow');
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

  // Choose between Login and Register
  if (step === 'choose-flow') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              <Map className="w-7 h-7" />
            </div>
            <CardTitle className="text-2xl">{t('appName')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => { setAuthFlow('login'); resetForm(); setStep('method'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-choose-login"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <LogIn className="w-5 h-5 text-primary" />
              </div>
              {t('login')}
            </Button>

            <Button
              onClick={() => { setAuthFlow('register'); resetForm(); setStep('method'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-choose-register"
            >
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-secondary" />
              </div>
              {t('register')}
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

  // Method selection (Email or WhatsApp)
  if (step === 'method') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              <Map className="w-7 h-7" />
            </div>
            <CardTitle className="text-2xl">{authFlow === 'login' ? t('login') : t('register')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => { setAuthMethod('email'); setStep(authFlow === 'login' ? 'login-input' : 'register-input'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-method-email"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              {authFlow === 'login' ? t('loginWithEmail') : t('email')}
            </Button>

            <Button
              onClick={() => { setAuthMethod('whatsapp'); setStep(authFlow === 'login' ? 'login-input' : 'register-input'); }}
              variant="outline"
              className="w-full h-14 text-lg justify-start gap-4"
              data-testid="button-method-whatsapp"
            >
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Phone className="w-5 h-5 text-green-600" />
              </div>
              {authFlow === 'login' ? t('loginWithWhatsApp') : t('whatsapp')}
            </Button>

            <Button
              variant="ghost"
              onClick={() => setStep('choose-flow')}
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

  // Login input (only identifier)
  if (step === 'login-input') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-4">
              {authMethod === 'email' ? <Mail className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
            </div>
            <CardTitle className="text-2xl">{t('login')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{authMethod === 'email' ? t('email') : t('whatsapp')} *</label>
              <Input
                type={authMethod === 'email' ? 'email' : 'tel'}
                placeholder={authMethod === 'email' ? t('enterEmail') : t('enterPhone')}
                value={identifier}
                onChange={(e) => { setIdentifier(e.target.value); setErrors({}); }}
                className={`h-12 text-lg ${errors.identifier ? 'border-destructive' : ''}`}
                data-testid="input-identifier"
              />
              {errors.identifier && <p className="text-xs text-destructive">{errors.identifier}</p>}
            </div>

            <Button
              onClick={handleSendOtp}
              disabled={sendOtpMutation.isPending}
              className="w-full h-12 text-lg"
              data-testid="button-send-code"
            >
              {sendOtpMutation.isPending ? t('loading') : t('sendCode')}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              {t('newUser')}{' '}
              <button 
                onClick={() => { setAuthFlow('register'); resetForm(); setStep('method'); }}
                className="text-primary hover:underline font-medium"
                data-testid="link-switch-to-register"
              >
                {t('register')}
              </button>
            </div>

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

  // Register input (identifier + first name + last name - all mandatory)
  if (step === 'register-input') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/60 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-secondary to-secondary/80 flex items-center justify-center text-white shadow-lg shadow-secondary/20 mb-4">
              <UserPlus className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl">{t('createAccount')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{authMethod === 'email' ? t('email') : t('whatsapp')} *</label>
              <Input
                type={authMethod === 'email' ? 'email' : 'tel'}
                placeholder={authMethod === 'email' ? t('enterEmail') : t('enterPhone')}
                value={identifier}
                onChange={(e) => { setIdentifier(e.target.value); setErrors(prev => ({ ...prev, identifier: '' })); }}
                className={`h-12 text-lg ${errors.identifier ? 'border-destructive' : ''}`}
                data-testid="input-identifier"
              />
              {errors.identifier && <p className="text-xs text-destructive">{errors.identifier}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('firstName')} *</label>
                <Input
                  placeholder={t('firstName')}
                  value={firstName}
                  onChange={(e) => { setFirstName(e.target.value); setErrors(prev => ({ ...prev, firstName: '' })); }}
                  className={errors.firstName ? 'border-destructive' : ''}
                  data-testid="input-firstname"
                />
                {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('lastName')} *</label>
                <Input
                  placeholder={t('lastName')}
                  value={lastName}
                  onChange={(e) => { setLastName(e.target.value); setErrors(prev => ({ ...prev, lastName: '' })); }}
                  className={errors.lastName ? 'border-destructive' : ''}
                  data-testid="input-lastname"
                />
                {errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}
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

            <div className="text-center text-sm text-muted-foreground">
              {t('existingUser')}{' '}
              <button 
                onClick={() => { setAuthFlow('login'); resetForm(); setStep('method'); }}
                className="text-primary hover:underline font-medium"
                data-testid="link-switch-to-login"
              >
                {t('login')}
              </button>
            </div>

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
              onClick={() => { setCode(''); setStep(authFlow === 'login' ? 'login-input' : 'register-input'); }}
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
