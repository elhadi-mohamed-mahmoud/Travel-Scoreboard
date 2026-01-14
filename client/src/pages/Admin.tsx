import { useAuth } from "@/hooks/use-auth";
import { useUsers, useUpdateUser } from "@/hooks/use-users";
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
import { ShieldAlert, Search, Edit2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const updateSchema = z.object({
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
  
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<any>(null);

  // Redirect if not admin
  if (currentUser && !currentUser.isAdmin) {
    setLocation("/dashboard");
    return null;
  }

  const filteredUsers = users?.filter(u => 
    u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">Manage users and travel statistics</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search users..." 
              className="pl-9 bg-white dark:bg-black/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading users...</div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[300px]">User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Travel Score</TableHead>
                  <TableHead className="text-right">Travel Count</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers?.map((u) => (
                  <TableRow key={u.id} className="hover:bg-muted/20">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                          {u.firstName?.[0]}
                        </div>
                        {u.firstName} {u.lastName} 
                        {u.isAdmin && <ShieldAlert className="w-4 h-4 text-secondary ml-1" />}
                      </div>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell className="text-right font-mono">{u.score || 0}</TableCell>
                    <TableCell className="text-right font-mono">{u.travelCount || 0}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => setEditingUser(u)}
                        className="hover:bg-primary/10 hover:text-primary"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                      No users found matching "{searchTerm}"
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Edit User Dialog */}
        <EditUserDialog 
          user={editingUser} 
          isOpen={!!editingUser} 
          onClose={() => setEditingUser(null)}
          onUpdate={(data) => {
            updateUser({ id: editingUser.id, ...data }, {
              onSuccess: () => {
                toast({ title: "User updated", description: "Stats updated successfully." });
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
  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      score: user?.score || 0,
      travelCount: user?.travelCount || 0,
    },
    values: { // Update form when user prop changes
      score: user?.score || 0,
      travelCount: user?.travelCount || 0,
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Stats</DialogTitle>
          <DialogDescription>
            Modify travel statistics for {user?.firstName} {user?.lastName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onUpdate)} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Travel Score</label>
              <Input type="number" {...form.register("score")} />
              {form.formState.errors.score && <p className="text-xs text-destructive">{form.formState.errors.score.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Travel Count</label>
              <Input type="number" {...form.register("travelCount")} />
              {form.formState.errors.travelCount && <p className="text-xs text-destructive">{form.formState.errors.travelCount.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
