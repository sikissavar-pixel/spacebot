import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Brain, Plus, Search, Edit, Trash2, MessageCircle, Bot } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Bot as BotType, BotQnA } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

const qnaFormSchema = z.object({
  question: z.string().min(1, "Soru gereklidir"),
  answer: z.string().min(1, "Cevap gereklidir"),
});

type QnAFormData = z.infer<typeof qnaFormSchema>;

export default function BotTraining() {
  const [selectedBotId, setSelectedBotId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingQnA, setEditingQnA] = useState<BotQnA | null>(null);
  const { toast } = useToast();

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  const { data: qnas, isLoading: qnasLoading } = useQuery({
    queryKey: ["/api/bots", selectedBotId, "qnas"],
    enabled: !!selectedBotId,
    retry: false,
  });

  const form = useForm<QnAFormData>({
    resolver: zodResolver(qnaFormSchema),
    defaultValues: {
      question: "",
      answer: "",
    },
  });

  const createQnAMutation = useMutation({
    mutationFn: async (data: QnAFormData) => {
      await apiRequest("POST", `/api/bots/${selectedBotId}/qnas`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots", selectedBotId, "qnas"] });
      toast({
        title: "Başarılı",
        description: "Soru-cevap başarıyla eklendi",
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
        description: "Soru-cevap eklenirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const updateQnAMutation = useMutation({
    mutationFn: async (data: QnAFormData) => {
      if (!editingQnA) return;
      await apiRequest("PUT", `/api/bots/${selectedBotId}/qnas/${editingQnA.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots", selectedBotId, "qnas"] });
      toast({
        title: "Başarılı",
        description: "Soru-cevap başarıyla güncellendi",
      });
      setEditingQnA(null);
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
        description: "Soru-cevap güncellenirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const deleteQnAMutation = useMutation({
    mutationFn: async (qnaId: string) => {
      await apiRequest("DELETE", `/api/bots/${selectedBotId}/qnas/${qnaId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots", selectedBotId, "qnas"] });
      toast({
        title: "Başarılı",
        description: "Soru-cevap başarıyla silindi",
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
        description: "Soru-cevap silinirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const filteredQnAs = qnas?.filter((qna: BotQnA) =>
    qna.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    qna.answer.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const selectedBot = bots?.find((bot: BotType) => bot.id === selectedBotId);

  const onSubmit = (data: QnAFormData) => {
    if (editingQnA) {
      updateQnAMutation.mutate(data);
    } else {
      createQnAMutation.mutate(data);
    }
  };

  const handleEdit = (qna: BotQnA) => {
    setEditingQnA(qna);
    form.setValue("question", qna.question);
    form.setValue("answer", qna.answer);
  };

  const handleCancelEdit = () => {
    setEditingQnA(null);
    form.reset();
    setIsCreateOpen(false);
  };

  const handleDelete = (qnaId: string) => {
    if (confirm("Bu soru-cevabı silmek istediğinizden emin misiniz?")) {
      deleteQnAMutation.mutate(qnaId);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Bot Eğitimi
        </h2>
        <p className="text-muted-foreground">Botlarınızı eğitin ve soru-cevap veritabanını yönetin</p>
      </div>

      {/* Bot Selection */}
      <Card className="cosmic-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2 text-accent" />
            Bot Seçimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger className="w-full" data-testid="select-bot-for-training">
              <SelectValue placeholder="Eğitilecek botu seçin" />
            </SelectTrigger>
            <SelectContent>
              {bots?.map((bot: BotType) => (
                <SelectItem key={bot.id} value={bot.id}>
                  <div className="flex items-center">
                    <Bot className="h-4 w-4 mr-2" />
                    {bot.name}
                    <Badge 
                      variant={bot.status === "active" ? "default" : "secondary"} 
                      className="ml-2 text-xs"
                    >
                      {bot.status === "active" ? "Aktif" : bot.status === "training" ? "Eğitim" : "Pasif"}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedBot && (
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium mb-2">{selectedBot.name}</h4>
              {selectedBot.description && (
                <p className="text-sm text-muted-foreground mb-2">{selectedBot.description}</p>
              )}
              <Badge variant="outline">
                {filteredQnAs.length} soru-cevap
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedBotId && (
        <>
          {/* Actions and Search */}
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Soru-cevap ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-qnas"
              />
            </div>
            
            <Dialog 
              open={isCreateOpen || !!editingQnA} 
              onOpenChange={(open) => {
                if (!open) handleCancelEdit();
                else setIsCreateOpen(true);
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90" data-testid="button-add-qna">
                  <Plus className="h-4 w-4 mr-2" />
                  Soru-Cevap Ekle
                </Button>
              </DialogTrigger>
              <DialogContent className="cosmic-border max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingQnA ? "Soru-Cevap Düzenle" : "Yeni Soru-Cevap Ekle"}
                  </DialogTitle>
                  <DialogDescription>
                    Botunuzun nasıl yanıt vereceğini öğretmek için soru-cevap çifti ekleyin.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="question"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Soru</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Kullanıcıların sorabileceği soru..." 
                              {...field} 
                              data-testid="input-question"
                              rows={3}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="answer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cevap</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Botun vereceği cevap..." 
                              {...field} 
                              data-testid="input-answer"
                              rows={4}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleCancelEdit}
                        data-testid="button-cancel-qna"
                      >
                        İptal
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createQnAMutation.isPending || updateQnAMutation.isPending}
                        data-testid="button-submit-qna"
                      >
                        {createQnAMutation.isPending || updateQnAMutation.isPending
                          ? "Kaydediliyor..." 
                          : editingQnA 
                            ? "Güncelle" 
                            : "Ekle"
                        }
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Q&A List */}
          {qnasLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="cosmic-border">
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                      <div className="h-3 bg-muted rounded w-full animate-pulse"></div>
                      <div className="h-3 bg-muted rounded w-5/6 animate-pulse"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredQnAs.length > 0 ? (
            <div className="space-y-4">
              {filteredQnAs.map((qna: BotQnA) => (
                <Card key={qna.id} className="cosmic-border hover:shadow-lg hover:shadow-primary/10 transition-all">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant="outline" className="mb-2">Soru</Badge>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(qna)}
                              data-testid={`button-edit-qna-${qna.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(qna.id)}
                              className="text-destructive hover:text-destructive"
                              data-testid={`button-delete-qna-${qna.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm font-medium">{qna.question}</p>
                      </div>
                      
                      <div>
                        <Badge variant="secondary" className="mb-2">Cevap</Badge>
                        <p className="text-sm text-muted-foreground">{qna.answer}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="cosmic-border">
              <CardContent className="p-12 text-center">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">
                  {searchTerm ? "Soru-cevap bulunamadı" : "Henüz soru-cevap eklenmemiş"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm 
                    ? "Arama kriterlerinize uygun soru-cevap bulunamadı."
                    : "Botunuzu eğitmek için soru-cevap çiftleri ekleyin."
                  }
                </p>
                {!searchTerm && (
                  <Button 
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-add-first-qna"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    İlk Soru-Cevabı Ekleyin
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!selectedBotId && !botsLoading && (
        <Card className="cosmic-border">
          <CardContent className="p-12 text-center">
            <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Bot seçin</h3>
            <p className="text-muted-foreground">
              Eğitmek istediğiniz botu yukarıdan seçin ve soru-cevap eklemeye başlayın.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
