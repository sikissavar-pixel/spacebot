import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Bot, Edit, Play, Trash2, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Bot as BotType } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

const botUpdateSchema = z.object({
  name: z.string().min(1, "Bot adı gereklidir"),
  description: z.string().optional(),
  status: z.enum(["active", "inactive", "training"]),
});

type BotUpdateData = z.infer<typeof botUpdateSchema>;

interface BotCardProps {
  bot: BotType;
  showActions?: boolean;
}

export function BotCard({ bot, showActions = false }: BotCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<BotUpdateData>({
    resolver: zodResolver(botUpdateSchema),
    defaultValues: {
      name: bot.name,
      description: bot.description || "",
      status: bot.status as "active" | "inactive" | "training",
    },
  });

  const updateBotMutation = useMutation({
    mutationFn: async (data: BotUpdateData) => {
      await apiRequest("PUT", `/api/bots/${bot.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: "Başarılı",
        description: "Bot başarıyla güncellendi",
      });
      setIsEditOpen(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Hata",
        description: "Bot güncellenirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const deleteBotMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/bots/${bot.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: "Başarılı",
        description: "Bot başarıyla silindi",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Hata",
        description: "Bot silinirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/20";
      case "training":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/20";
      case "inactive":
        return "bg-gray-500/20 text-gray-400 border-gray-500/20";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Aktif";
      case "training":
        return "Eğitim Aşamasında";
      case "inactive":
        return "Pasif";
      default:
        return "Bilinmiyor";
    }
  };

  const handleEdit = () => {
    setIsEditOpen(true);
  };

  const handleDelete = () => {
    if (confirm(`"${bot.name}" adlı botu silmek istediğinizden emin misiniz?`)) {
      deleteBotMutation.mutate();
    }
  };

  const handleTest = () => {
    // Navigate to test area with this bot
    window.location.href = `/test?bot=${bot.id}`;
  };

  const onSubmit = (data: BotUpdateData) => {
    updateBotMutation.mutate(data);
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <Card className="cosmic-border hover:shadow-lg hover:shadow-primary/10 transition-all">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium truncate" data-testid={`bot-name-${bot.id}`}>
                  {bot.name}
                </h4>
                {bot.description && (
                  <p className="text-sm text-muted-foreground truncate" data-testid={`bot-description-${bot.id}`}>
                    {bot.description}
                  </p>
                )}
                <div className="flex items-center space-x-3 mt-2">
                  <Badge 
                    className={`text-xs ${getStatusColor(bot.status)}`}
                    data-testid={`bot-status-${bot.id}`}
                  >
                    {getStatusText(bot.status)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Son güncelleme: {formatDate(bot.updatedAt)}
                  </span>
                </div>
              </div>
            </div>
            
            {showActions && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-bot-menu-${bot.id}`}>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleEdit} data-testid={`button-edit-bot-${bot.id}`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Düzenle
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleTest} data-testid={`button-test-bot-${bot.id}`}>
                    <Play className="h-4 w-4 mr-2" />
                    Test Et
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleDelete} 
                    className="text-destructive"
                    data-testid={`button-delete-bot-${bot.id}`}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Sil
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {!showActions && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEdit}
                  data-testid={`button-edit-bot-${bot.id}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleTest}
                  data-testid={`button-test-bot-${bot.id}`}
                >
                  <Play className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  className="text-destructive hover:text-destructive"
                  data-testid={`button-delete-bot-${bot.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="cosmic-border">
          <DialogHeader>
            <DialogTitle>Bot Düzenle</DialogTitle>
            <DialogDescription>
              Bot bilgilerini güncelleyin.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bot Adı</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Bot adını girin" 
                        {...field} 
                        data-testid="input-edit-bot-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Açıklama</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Bot açıklaması" 
                        {...field} 
                        data-testid="input-edit-bot-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durum</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-edit-bot-status">
                          <SelectValue placeholder="Durum seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Aktif</SelectItem>
                        <SelectItem value="inactive">Pasif</SelectItem>
                        <SelectItem value="training">Eğitim Aşamasında</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditOpen(false)}
                  data-testid="button-cancel-edit-bot"
                >
                  İptal
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateBotMutation.isPending}
                  data-testid="button-save-edit-bot"
                >
                  {updateBotMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
