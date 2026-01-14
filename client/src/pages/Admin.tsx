import { useAuth } from "@/hooks/use-auth";
import { useUsers, useUpdateUser } from "@/hooks/use-users";
import { useLanguage } from "@/lib/language-context";
import { Layout } from "@/components/ui/Layout";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { ShieldAlert, Search, Edit2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const updateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  score: z.coerce.number().min(0, "Score must be positive"),
  travelCount: z.coerce.number().min(0, "Count must be positive"),
});

type UpdateFormValues = z.infer<typeof updateSchema>;

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [_, setLocation] = useLocation();
  const { data: users, isLoading } = useUsers();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<any>(null);

  if (currentUser && !currentUser.isAdmin) {
    setLocation("/dashboard");
    return null;
  }

  const filteredUsers = users?.filter(u => 
    u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">{t('adminPanel')}</h1>
            <p className="text-muted-foreground">{t('allUsers')}</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search users..." 
              className="pl-9 bg-white dark:bg-black/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search-users"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">{t('loading')}</div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[200px]">{t('user')}</TableHead>
                  <TableHead>{t('email')}</TableHead>
                  <TableHead>{t('phone')}</TableHead>
                  <TableHead className="text-right">{t('yourScore')}</TableHead>
                  <TableHead className="text-right">{t('yourTravels')}</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers?.map((u) => (
                  <TableRow key={u.id} className="hover:bg-muted/20" data-testid={`row-user-${u.id}`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                          {u.firstName?.[0] || '?'}
                        </div>
                        {u.firstName} {u.lastName} 
                        {u.isAdmin && <ShieldAlert className="w-4 h-4 text-secondary ml-1" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{u.email || '-'}</TableCell>
                    <TableCell className="text-sm">{u.phone || '-'}</TableCell>
                    <TableCell className="text-right font-mono">{u.score || 0}</TableCell>
                    <TableCell className="text-right font-mono">{u.travelCount || 0}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => setEditingUser(u)}
                        className="hover:bg-primary/10 hover:text-primary"
                        data-testid={`button-edit-user-${u.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      No users found matching "{searchTerm}"
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>

        <EditUserDialog 
          user={editingUser} 
          isOpen={!!editingUser} 
          onClose={() => setEditingUser(null)}
          onUpdate={(data) => {
            const cleanData = {
              ...data,
              email: data.email || undefined,
              phone: data.phone || undefined,
              firstName: data.firstName || undefined,
              lastName: data.lastName || undefined,
            };
            updateUser({ id: editingUser.id, ...cleanData }, {
              onSuccess: () => {
                toast({ title: t('profileUpdated'), description: "User updated successfully." });
                setEditingUser(null);
              },
              onError: () => toast({ title: "Error", description: "Update failed", variant: "destructive" })
            });
          }}
          isPending={isUpdating}
        />
      </div>
    </Layout>
  );
}

function EditUserDialog({ user, isOpen, onClose, onUpdate, isPending }: { 
  user: any; 
  isOpen: boolean; 
  onClose: () => void; 
  onUpdate: (data: UpdateFormValues) => void; 
  isPending: boolean;
}) {
  const { t } = useLanguage();
  
  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    values: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      score: user?.score || 0,
      travelCount: user?.travelCount || 0,
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('updateUser')}</DialogTitle>
          <DialogDescription>
            Edit user information for {user?.firstName} {user?.lastName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onUpdate)} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('firstName')}</label>
              <Input {...form.register("firstName")} data-testid="input-edit-firstname" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('lastName')}</label>
              <Input {...form.register("lastName")} data-testid="input-edit-lastname" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('email')}</label>
            <Input type="email" {...form.register("email")} data-testid="input-edit-email" />
            {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('phone')}</label>
            <Input type="tel" {...form.register("phone")} placeholder="+1234567890" data-testid="input-edit-phone" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('yourScore')}</label>
              <Input type="number" {...form.register("score")} data-testid="input-edit-score" />
              {form.formState.errors.score && <p className="text-xs text-destructive">{form.formState.errors.score.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('yourTravels')}</label>
              <Input type="number" {...form.register("travelCount")} data-testid="input-edit-travels" />
              {form.formState.errors.travelCount && <p className="text-xs text-destructive">{form.formState.errors.travelCount.message}</p>}
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>{t('cancel')}</Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-user">
              {isPending ? t('loading') : t('saveChanges')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
