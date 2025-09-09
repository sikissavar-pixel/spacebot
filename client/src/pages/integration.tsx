import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Copy, ExternalLink, Bot, Globe, Zap, Settings } from "lucide-react";
import type { Bot as BotType } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Integration() {
  const [selectedBotId, setSelectedBotId] = useState<string>("");
  const [embedType, setEmbedType] = useState<string>("html");
  const { toast } = useToast();

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  const { data: embedCode, isLoading: embedLoading } = useQuery({
    queryKey: ["/api/bots", selectedBotId, "embed-code", embedType],
    enabled: !!selectedBotId && !!embedType,
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/api/bots/${selectedBotId}/embed-code?type=${embedType}`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      
      return response.json();
    },
  });

  const selectedBot = bots?.find((bot: BotType) => bot.id === selectedBotId);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Kopyalandı",
        description: "Entegrasyon kodu panoya kopyalandı",
      });
    }).catch(() => {
      toast({
        title: "Hata",
        description: "Kopyalama işlemi başarısız",
        variant: "destructive",
      });
    });
  };

  const integrationTypes = [
    {
      id: "wordpress",
      name: "WordPress",
      description: "WordPress sitenize kolayca entegre edin",
      icon: Globe,
      color: "blue",
    },
    {
      id: "jivo",
      name: "Jivo",
      description: "Jivo canlı destek sistemi ile entegrasyon",
      icon: Zap,
      color: "green",
    },
    {
      id: "html",
      name: "HTML/JavaScript",
      description: "Herhangi bir web sitesine genel entegrasyon",
      icon: Code,
      color: "purple",
    },
  ];

  if (botsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-32 animate-pulse"></div>
          <div className="h-5 bg-muted rounded w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-card rounded-lg animate-pulse cosmic-border"></div>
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
          Entegrasyon
        </h2>
        <p className="text-muted-foreground">Botlarınızı web sitenize ve diğer platformlara entegre edin</p>
      </div>

      {/* Bot Selection */}
      <Card className="cosmic-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bot className="h-5 w-5 mr-2 text-primary" />
            Bot Seçimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger className="w-full" data-testid="select-bot-for-integration">
              <SelectValue placeholder="Entegre edilecek botu seçin" />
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
        <>
          {/* Integration Types */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {integrationTypes.map((type) => {
              const Icon = type.icon;
              const isSelected = embedType === type.id;
              
              return (
                <Card 
                  key={type.id}
                  className={`cosmic-border cursor-pointer transition-all hover:shadow-lg ${
                    isSelected 
                      ? "ring-2 ring-primary bg-primary/5" 
                      : "hover:shadow-primary/20"
                  }`}
                  onClick={() => setEmbedType(type.id)}
                  data-testid={`card-integration-${type.id}`}
                >
                  <CardContent className="p-6 text-center">
                    <Icon className={`h-12 w-12 mx-auto mb-4 ${
                      type.color === "blue" ? "text-blue-400" :
                      type.color === "green" ? "text-green-400" :
                      "text-purple-400"
                    }`} />
                    <h3 className="text-lg font-semibold mb-2">{type.name}</h3>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                    {isSelected && (
                      <Badge className="mt-3 bg-primary">Seçili</Badge>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Integration Code */}
          {embedType && (
            <Card className="cosmic-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Code className="h-5 w-5 mr-2 text-accent" />
                    Entegrasyon Kodu
                  </CardTitle>
                  {embedCode && (
                    <Button
                      onClick={() => copyToClipboard(embedCode.embedCode)}
                      variant="outline"
                      size="sm"
                      data-testid="button-copy-embed-code"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Kopyala
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {embedLoading ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-muted rounded w-1/4 animate-pulse"></div>
                    <div className="h-24 bg-muted rounded animate-pulse"></div>
                  </div>
                ) : embedCode ? (
                  <div className="space-y-4">
                    <div className="bg-muted rounded-lg p-4 font-mono text-sm overflow-x-auto">
                      <pre className="text-muted-foreground whitespace-pre-wrap">
                        {embedCode.embedCode}
                      </pre>
                    </div>
                    
                    {/* Installation Instructions */}
                    <Tabs defaultValue="instructions" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="instructions">Kurulum Talimatları</TabsTrigger>
                        <TabsTrigger value="customization">Özelleştirme</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="instructions" className="space-y-4">
                        <div className="space-y-3">
                          {embedType === "wordpress" && (
                            <>
                              <h4 className="font-medium">WordPress Kurulumu:</h4>
                              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                <li>WordPress admin paneline giriş yapın</li>
                                <li>Görünüm → Tema Düzenleyici'ye gidin</li>
                                <li>functions.php dosyasını seçin</li>
                                <li>Yukarıdaki kodu dosyanın sonuna ekleyin</li>
                                <li>Değişiklikleri kaydedin</li>
                              </ol>
                            </>
                          )}
                          
                          {embedType === "jivo" && (
                            <>
                              <h4 className="font-medium">Jivo Entegrasyonu:</h4>
                              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                <li>Jivo admin paneline giriş yapın</li>
                                <li>Ayarlar → Entegrasyonlar bölümüne gidin</li>
                                <li>Özel JavaScript seçeneğini bulun</li>
                                <li>Yukarıdaki kodu JavaScript alanına yapıştırın</li>
                                <li>Ayarları kaydedin ve etkinleştirin</li>
                              </ol>
                            </>
                          )}
                          
                          {embedType === "html" && (
                            <>
                              <h4 className="font-medium">HTML/JavaScript Kurulumu:</h4>
                              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                <li>HTML dosyanızı düzenleyin</li>
                                <li>Yukarıdaki kodu &lt;/body&gt; etiketinden önce ekleyin</li>
                                <li>Sayfayı kaydedin ve yayınlayın</li>
                                <li>Bot widget'ı otomatik olarak görünecektir</li>
                              </ol>
                            </>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="customization" className="space-y-4">
                        <div className="space-y-3">
                          <h4 className="font-medium">Özelleştirme Seçenekleri:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <h5 className="font-medium text-foreground">Görünüm</h5>
                              <ul className="space-y-1 text-muted-foreground">
                                <li>• Widget pozisyonu (sağ alt, sol alt)</li>
                                <li>• Renk teması özelleştirme</li>
                                <li>• Bot avatar değiştirme</li>
                                <li>• Hoş geldin mesajı</li>
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <h5 className="font-medium text-foreground">Davranış</h5>
                              <ul className="space-y-1 text-muted-foreground">
                                <li>• Otomatik açılma süresi</li>
                                <li>• Çalışma saatleri</li>
                                <li>• Dil ayarları</li>
                                <li>• Bildirim sesleri</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Entegrasyon kodu yükleniyor...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Help Section */}
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle>Yardım ve Destek</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Sık Sorulan Sorular</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Bot neden görünmüyor?</li>
                    <li>• Nasıl özelleştirebilirim?</li>
                    <li>• Mobil uyumlu mu?</li>
                    <li>• Performans etkileri nedir?</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Teknik Destek</h4>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-documentation">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Dokümantasyon
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-contact-support">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Destek Ekibi
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!selectedBotId && (
        <Card className="cosmic-border">
          <CardContent className="p-12 text-center">
            <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Bot seçin</h3>
            <p className="text-muted-foreground">
              Entegre etmek istediğiniz botu yukarıdan seçin ve entegrasyon kodunu alın.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
