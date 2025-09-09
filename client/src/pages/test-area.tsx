import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChatInterface } from "@/components/chat-interface";
import { FlaskConical, Bot, MessageSquare, Clock, CheckCircle, XCircle } from "lucide-react";
import type { Bot as BotType, BotConversation } from "@shared/schema";

export default function TestArea() {
  const [selectedBotId, setSelectedBotId] = useState<string>("");

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  const { data: conversations, isLoading: conversationsLoading } = useQuery({
    queryKey: ["/api/bots", selectedBotId, "conversations"],
    enabled: !!selectedBotId,
    retry: false,
  });

  const selectedBot = bots?.find((bot: BotType) => bot.id === selectedBotId);

  const testQuestions = [
    "Merhaba, nasılsınız?",
    "Ürünleriniz hakkında bilgi alabilir miyim?",
    "Fiyat listesi var mı?",
    "Nasıl sipariş verebilirim?",
    "Kargo süresi ne kadar?",
    "İade politikanız nedir?",
    "Müşteri hizmetleri ile nasıl iletişime geçebilirim?",
    "Çalışma saatleriniz nedir?",
  ];

  if (botsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-32 animate-pulse"></div>
          <div className="h-5 bg-muted rounded w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-96 bg-card rounded-lg animate-pulse cosmic-border"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Test Alanı
        </h2>
        <p className="text-muted-foreground">Botlarınızı test edin ve performanslarını analiz edin</p>
      </div>

      {/* Bot Selection */}
      <Card className="cosmic-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <FlaskConical className="h-5 w-5 mr-2 text-accent" />
            Bot Seçimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger className="w-full" data-testid="select-bot-for-testing">
              <SelectValue placeholder="Test edilecek botu seçin" />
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
                <p className="text-sm text-muted-foreground">{selectedBot.description}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedBotId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chat Interface */}
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-2 text-primary" />
                Canlı Test
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChatInterface botId={selectedBotId} />
            </CardContent>
          </Card>

          {/* Test Results and Suggestions */}
          <div className="space-y-6">
            {/* Quick Test Questions */}
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle className="text-lg">Hızlı Test Soruları</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Yaygın sorularla botunuzu hızlıca test edin
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {testQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-left h-auto p-3"
                    onClick={() => {
                      // This would send the question to the chat interface
                      const event = new CustomEvent('sendTestMessage', { 
                        detail: { message: question } 
                      });
                      window.dispatchEvent(event);
                    }}
                    data-testid={`button-test-question-${index}`}
                  >
                    <span className="text-xs text-muted-foreground mr-2">Q{index + 1}:</span>
                    <span className="flex-1">{question}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Recent Test Results */}
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle className="text-lg">Son Test Sonuçları</CardTitle>
              </CardHeader>
              <CardContent>
                {conversationsLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                        <div className="h-3 bg-muted rounded w-1/2 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                ) : conversations && conversations.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {conversations.slice(0, 10).map((conversation: BotConversation) => (
                      <div key={conversation.id} className="p-3 bg-muted/30 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {conversation.matched ? (
                              <CheckCircle className="h-4 w-4 text-green-400" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-400" />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {conversation.matched ? "Başarılı" : "Cevap bulunamadı"}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{conversation.responseTime}ms</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium line-clamp-2">
                            {conversation.userMessage}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {conversation.botResponse}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                    <p className="text-sm text-muted-foreground">
                      Henüz test yapılmamış
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {selectedBotId && (
        <Tabs defaultValue="analysis" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analysis">Analiz</TabsTrigger>
            <TabsTrigger value="suggestions">Öneriler</TabsTrigger>
            <TabsTrigger value="performance">Performans</TabsTrigger>
          </TabsList>
          
          <TabsContent value="analysis" className="space-y-4">
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Bot Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">
                      {conversations?.filter((c: BotConversation) => c.matched).length || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Başarılı Yanıt</div>
                  </div>
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <div className="text-2xl font-bold text-red-400">
                      {conversations?.filter((c: BotConversation) => !c.matched).length || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Başarısız Yanıt</div>
                  </div>
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <div className="text-2xl font-bold text-blue-400">
                      {conversations?.length 
                        ? Math.round(conversations.reduce((acc: number, c: BotConversation) => acc + c.responseTime, 0) / conversations.length)
                        : 0
                      }ms
                    </div>
                    <div className="text-sm text-muted-foreground">Ort. Yanıt Süresi</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="suggestions" className="space-y-4">
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Geliştirme Önerileri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <h4 className="font-medium text-yellow-400 mb-2">Soru-Cevap Veritabanını Genişletin</h4>
                    <p className="text-sm text-muted-foreground">
                      Daha fazla soru-cevap çifti ekleyerek botunuzun başarı oranını artırabilirsiniz.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <h4 className="font-medium text-blue-400 mb-2">Benzer Soruları Gruplandırın</h4>
                    <p className="text-sm text-muted-foreground">
                      Aynı anlama gelen farklı sorular için alternatif ifadeler ekleyin.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <h4 className="font-medium text-green-400 mb-2">Cevapları İyileştirin</h4>
                    <p className="text-sm text-muted-foreground">
                      Daha detaylı ve yardımcı cevaplar yazarak kullanıcı deneyimini artırın.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="performance" className="space-y-4">
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Performans Metrikleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Başarı Oranı</span>
                      <span>
                        {conversations?.length 
                          ? Math.round((conversations.filter((c: BotConversation) => c.matched).length / conversations.length) * 100)
                          : 0
                        }%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-300" 
                        style={{
                          width: `${conversations?.length 
                            ? (conversations.filter((c: BotConversation) => c.matched).length / conversations.length) * 100
                            : 0
                          }%`
                        }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Yanıt Hızı</span>
                      <span>Çok İyi</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-400 h-2 rounded-full w-4/5"></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Kullanıcı Memnuniyeti</span>
                      <span>İyi</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-blue-400 h-2 rounded-full w-3/4"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {!selectedBotId && (
        <Card className="cosmic-border">
          <CardContent className="p-12 text-center">
            <FlaskConical className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Bot seçin</h3>
            <p className="text-muted-foreground">
              Test etmek istediğiniz botu yukarıdan seçin ve test etmeye başlayın.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
