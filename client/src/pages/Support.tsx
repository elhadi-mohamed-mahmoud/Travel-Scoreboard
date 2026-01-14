import { Layout } from "@/components/ui/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, LifeBuoy, ExternalLink, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { SiWhatsapp } from "react-icons/si";
import { useAppSettings } from "@/hooks/use-app-settings";

export default function Support() {
  const { t } = useLanguage();
  const { settings, isLoading } = useAppSettings();

  const supportWhatsApp = settings?.supportWhatsApp || "1234567890";
  const supportEmail = settings?.supportEmail || "support@confortvoyage.app";

  const openWhatsApp = () => {
    const message = encodeURIComponent("Hello, I need help with Confort Voyage app.");
    window.open(`https://wa.me/${supportWhatsApp}?text=${message}`, '_blank');
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-display font-bold mb-2">{t('support')}</h1>
          <p className="text-muted-foreground">{t('supportDescription')}</p>
        </div>

        <div className="grid gap-6">
          <Card className="border-green-200 dark:border-green-900/50 bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-card shadow-lg overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-green-700 dark:text-green-400">
                <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/30">
                  <SiWhatsapp className="w-6 h-6" />
                </div>
                {t('contactViaWhatsApp')}
              </CardTitle>
              <CardDescription className="text-green-600/80 dark:text-green-400/80">
                {t('supportDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={openWhatsApp}
                className="w-full h-14 text-lg bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/25"
                data-testid="button-whatsapp-support"
              >
                <SiWhatsapp className="w-5 h-5 mr-3" />
                {t('contactViaWhatsApp')}
                <ExternalLink className="w-4 h-4 ml-auto" />
              </Button>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-primary/5 border-primary/10">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">{t('email')}</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Prefer email? Reach us at:
                    </p>
                    <a href={`mailto:${supportEmail}`} className="text-primary font-medium hover:underline text-sm">
                      {supportEmail}
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/5 border-secondary/10">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-secondary/10 rounded-xl text-secondary">
                    <LifeBuoy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">FAQ</h4>
                    <p className="text-sm text-muted-foreground">
                      Check our FAQ for answers to common questions about scoring and travels.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
