import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BotCard } from "@/components/bot-card";
import { Bot, Plus, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Bot as BotType } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

const botFormSchema = z.object({
  name: z.string().min(1, "Bot adı gereklidir"),
  description: z.string().optional(),
  status: z.enum(["active", "inactive", "training"]),
});

type BotFormData = z.infer<typeof botFormSchema>;

export default function BotManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();

  const { data: bots, isLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  const form = useForm<BotFormData>({
    resolver: zodResolver(botFormSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "active",
    },
  });

  const createBotMutation = useMutation({
    mutationFn: async (data: BotFormData) => {
      await apiRequest("POST", "/api/bots", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: "Başarılı",
        description: "Bot başarıyla oluşturuldu",
      });
      setIsCreateOpen(false);
      form.reset();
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
        description: "Bot oluşturulurken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const filteredBots = bots?.filter((bot: BotType) =>
    bot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bot.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const onSubmit = (data: BotFormData) => {
    createBotMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-32 animate-pulse"></div>
          <div className="h-5 bg-muted rounded w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-card rounded-lg animate-pulse cosmic-border"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Bot Yönetimi
          </h2>
          <p className="text-muted-foreground">Chatbotlarınızı oluşturun ve yönetin</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90" data-testid="button-create-bot">
              <Plus className="h-4 w-4 mr-2" />
              Yeni Bot Oluştur
            </Button>
          </DialogTrigger>
          <DialogContent className="cosmic-border">
            <DialogHeader>
              <DialogTitle>Yeni Bot Oluştur</DialogTitle>
              <DialogDescription>
                Yeni bir chatbot oluşturun ve özelleştirin.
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
                          placeholder="Örn: Müşteri Destek Botu" 
                          {...field} 
                          data-testid="input-bot-name"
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
                      <FormLabel>Açıklama (İsteğe bağlı)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Bot ne işe yarar?" 
                          {...field} 
                          data-testid="input-bot-description"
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-bot-status">
                            <SelectValue placeholder="Bot durumunu seçin" />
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
                    onClick={() => setIsCreateOpen(false)}
                    data-testid="button-cancel-create"
                  >
                    İptal
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createBotMutation.isPending}
                    data-testid="button-submit-create"
                  >
                    {createBotMutation.isPending ? "Oluşturuluyor..." : "Bot Oluştur"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <Card className="cosmic-border">
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Bot ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-bots"
              />
            </div>
            <Badge variant="outline" className="whitespace-nowrap">
              {filteredBots.length} bot bulundu
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Bots Grid */}
      {filteredBots.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBots.map((bot: BotType) => (
            <BotCard key={bot.id} bot={bot} showActions />
          ))}
        </div>
      ) : (
        <Card className="cosmic-border">
          <CardContent className="p-12 text-center">
            <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {searchTerm ? "Bot bulunamadı" : "Henüz bot oluşturmadınız"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm 
                ? "Arama kriterlerinize uygun bot bulunamadı. Farklı terimler deneyin."
                : "İlk chatbotunuzu oluşturmak için yukarıdaki butona tıklayın."
              }
            </p>
            {!searchTerm && (
              <Button 
                onClick={() => setIsCreateOpen(true)}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-create-first-bot"
              >
                <Plus className="h-4 w-4 mr-2" />
                İlk Botunuzu Oluşturun
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
