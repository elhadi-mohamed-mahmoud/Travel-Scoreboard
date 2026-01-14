import { useAuth } from "@/hooks/use-auth";
import { useCreateMessage } from "@/hooks/use-messages";
import { Layout } from "@/components/ui/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LifeBuoy, Send, Mail, MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const messageSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  content: z.string().min(10, "Message must be at least 10 characters"),
});

type MessageFormValues = z.infer<typeof messageSchema>;

export default function Support() {
  const { user } = useAuth();
  const { mutate: sendMessage, isPending } = useCreateMessage();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
  });

  const onSubmit = (data: MessageFormValues) => {
    sendMessage(
      { ...data, userId: user?.id },
      {
        onSuccess: () => {
          setIsSuccess(true);
          form.reset();
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-display font-bold mb-2">How can we help?</h1>
          <p className="text-muted-foreground">We're here to support your travel journey.</p>
        </div>

        {isSuccess ? (
          <Card className="border-green-100 bg-green-50/50 dark:bg-green-900/10">
            <CardContent className="pt-6 flex flex-col items-center text-center py-12">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6 text-green-600 dark:text-green-400">
                <Send className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold font-display text-green-900 dark:text-green-100 mb-2">Message Sent!</h3>
              <p className="text-green-800/80 dark:text-green-200/80 mb-6 max-w-sm">
                Thanks for reaching out. Our support team will get back to you at <strong>{user?.email}</strong> shortly.
              </p>
              <Button onClick={() => setIsSuccess(false)} variant="outline" className="bg-white hover:bg-green-50">
                Send another message
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <Card className="border-border shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    Contact Support
                  </CardTitle>
                  <CardDescription>
                    Send us a direct message and we'll respond within 24 hours.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Subject</label>
                      <Input placeholder="Issue with score update..." {...form.register("subject")} />
                      {form.formState.errors.subject && (
                        <p className="text-xs text-destructive">{form.formState.errors.subject.message}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Message</label>
                      <Textarea 
                        placeholder="Describe your issue or question..." 
                        className="min-h-[150px] resize-none"
                        {...form.register("content")} 
                      />
                      {form.formState.errors.content && (
                        <p className="text-xs text-destructive">{form.formState.errors.content.message}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full" disabled={isPending}>
                      {isPending ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-primary/5 border-primary/10">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-1">Email Us Directly</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Prefer email? You can reach us at:
                      </p>
                      <a href="mailto:support@travelscore.app" className="text-primary font-medium hover:underline text-sm">
                        support@travelscore.app
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-secondary/5 border-secondary/10">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
                      <LifeBuoy className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-1">FAQ</h4>
                      <p className="text-sm text-muted-foreground">
                        Have you checked our FAQ? Most common questions about scoring are answered there.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
