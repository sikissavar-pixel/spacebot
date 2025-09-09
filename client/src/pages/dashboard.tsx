import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/stats-card";
import { BotCard } from "@/components/bot-card";
import { ChatInterface } from "@/components/chat-interface";
import { Bot, MessageSquare, CheckCircle, Clock, Plus, Edit, Play, Trash2 } from "lucide-react";
import type { Bot as BotType } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  const handleUnauthorized = () => {
    toast({
      title: "Unauthorized",
      description: "You are logged out. Logging in again...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
  };

  useEffect(() => {
    if (statsLoading || botsLoading) return;
  }, [statsLoading, botsLoading]);

  if (statsLoading || botsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-32 animate-pulse"></div>
          <div className="h-5 bg-muted rounded w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-card rounded-lg animate-pulse cosmic-border"></div>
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
          Dashboard
        </h2>
        <p className="text-muted-foreground">Bot performansınızı yönetin ve izleyin</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Aktif Botlar"
          value={stats?.activeBots || 0}
          icon={Bot}
          change="+2 bu ay"
          trend="up"
          color="primary"
        />
        <StatsCard
          title="Toplam Konuşma"
          value={stats?.totalConversations || 0}
          icon={MessageSquare}
          change="+15% önceki aya göre"
          trend="up"
          color="accent"
        />
        <StatsCard
          title="Başarı Oranı"
          value={`${stats?.successRate || 0}%`}
          icon={CheckCircle}
          change="+2.1% bu hafta"
          trend="up"
          color="blue"
        />
        <StatsCard
          title="Ort. Yanıt Süresi"
          value={`${(stats?.avgResponseTime || 0) / 1000}s`}
          icon={Clock}
          change="-0.2s iyileşme"
          trend="down"
          color="orange"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bot Management Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Your Bots */}
          <Card className="cosmic-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Botlarınız</CardTitle>
                <Button 
                  className="bg-primary hover:bg-primary/90"
                  data-testid="button-new-bot"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Yeni Bot
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {bots && bots.length > 0 ? (
                bots.map((bot: BotType) => (
                  <BotCard key={bot.id} bot={bot} />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Henüz bot oluşturmadınız</p>
                  <p className="text-sm">İlk botunuzu oluşturmak için yukarıdaki butona tıklayın</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Integration Section */}
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Entegrasyon Kodları</CardTitle>
              <p className="text-muted-foreground">Botlarınızı web sitenize kolayca ekleyin</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* WordPress Integration */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium flex items-center">
                    <div className="w-4 h-4 bg-blue-400 rounded mr-2"></div>
                    WordPress Entegrasyonu
                  </h4>
                  <Button variant="outline" size="sm" data-testid="button-copy-wordpress">
                    Kopyala
                  </Button>
                </div>
                <div className="bg-muted rounded-md p-3 font-mono text-sm text-muted-foreground overflow-x-auto">
                  &lt;script src="https://spacebot.ai/embed/widget.js" data-bot-id="your-bot-id"&gt;&lt;/script&gt;
                </div>
              </div>

              {/* Jivo Integration */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium flex items-center">
                    <div className="w-4 h-4 bg-green-400 rounded mr-2"></div>
                    Jivo Entegrasyonu
                  </h4>
                  <Button variant="outline" size="sm" data-testid="button-copy-jivo">
                    Kopyala
                  </Button>
                </div>
                <div className="bg-muted rounded-md p-3 font-mono text-sm text-muted-foreground overflow-x-auto">
                  &lt;script&gt;window.spaceBotConfig = {`{botId: 'your-bot-id', apiKey: 'your-api-key'}`};&lt;/script&gt;
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Content */}
        <div className="space-y-6">
          {/* Quick Test Chat */}
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center">
                <Play className="h-5 w-5 mr-2 text-accent" />
                Hızlı Test
              </CardTitle>
              <p className="text-sm text-muted-foreground">Botunuzu hemen test edin</p>
            </CardHeader>
            <CardContent>
              <ChatInterface botId={bots?.[0]?.id} />
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Son Aktiviteler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm">Sistem başarıyla başlatıldı</p>
                    <p className="text-xs text-muted-foreground">Az önce</p>
                  </div>
                </div>
                
                {stats?.totalConversations > 0 && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm">{stats.totalConversations} konuşma tamamlandı</p>
                      <p className="text-xs text-muted-foreground">Bugün</p>
                    </div>
                  </div>
                )}
                
                {stats?.totalBots > 0 && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm">{stats.totalBots} bot aktif</p>
                      <p className="text-xs text-muted-foreground">Şu anda</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
