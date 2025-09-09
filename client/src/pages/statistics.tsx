import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsCard } from "@/components/stats-card";
import { 
  TrendingUp, 
  Bot, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  BarChart3, 
  Calendar,
  Users,
  Zap
} from "lucide-react";
import type { Bot as BotType, BotConversation } from "@shared/schema";

export default function Statistics() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["/api/bots"],
    retry: false,
  });

  // Mock data for charts - in a real app this would come from the API
  const weeklyData = [
    { day: "Pazartesi", messages: 850, success: 720 },
    { day: "Salı", messages: 720, success: 650 },
    { day: "Çarşamba", messages: 950, success: 890 },
    { day: "Perşembe", messages: 680, success: 580 },
    { day: "Cuma", messages: 880, success: 820 },
    { day: "Cumartesi", messages: 600, success: 520 },
    { day: "Pazar", messages: 450, success: 380 },
  ];

  const topBots = bots?.slice(0, 5) || [];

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
          İstatistikler
        </h2>
        <p className="text-muted-foreground">Bot performansınızı detaylı analiz edin</p>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Toplam Bot"
          value={stats?.totalBots || 0}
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
          color="green"
        />
        <StatsCard
          title="Ort. Yanıt Süresi"
          value={`${Math.round((stats?.avgResponseTime || 0) / 1000 * 10) / 10}s`}
          icon={Clock}
          change="-0.2s iyileşme"
          trend="down"
          color="orange"
        />
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="performance">Performans</TabsTrigger>
          <TabsTrigger value="bots">Bot Analizi</TabsTrigger>
          <TabsTrigger value="trends">Trendler</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Performance Chart */}
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                  Haftalık Performans
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weeklyData.map((day, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{day.day}</span>
                        <div className="flex space-x-4 text-muted-foreground">
                          <span>{day.messages} mesaj</span>
                          <span>{Math.round((day.success / day.messages) * 100)}% başarı</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <div className="flex-1 bg-muted rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${(day.messages / 1000) * 100}%` }}
                          ></div>
                        </div>
                        <div className="w-16 bg-muted rounded-full h-2">
                          <div 
                            className="bg-green-400 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${(day.success / day.messages) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Hızlı İstatistikler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-blue-400" />
                      <span className="text-sm">Aktif Kullanıcılar</span>
                    </div>
                    <span className="font-semibold">1,234</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-green-400" />
                      <span className="text-sm">Bugünkü Konuşmalar</span>
                    </div>
                    <span className="font-semibold">89</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Zap className="h-5 w-5 text-yellow-400" />
                      <span className="text-sm">En Hızlı Yanıt</span>
                    </div>
                    <span className="font-semibold">120ms</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                      <span className="text-sm">En Yüksek Başarı</span>
                    </div>
                    <span className="font-semibold">100%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Yanıt Süreleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>0-500ms</span>
                      <span className="text-green-400">85%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-400 h-2 rounded-full w-4/5"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>500ms-1s</span>
                      <span className="text-yellow-400">12%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-yellow-400 h-2 rounded-full w-1/8"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>1s+</span>
                      <span className="text-red-400">3%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-red-400 h-2 rounded-full w-1/12"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Başarı Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-400 mb-2">
                      {stats?.successRate || 0}%
                    </div>
                    <p className="text-muted-foreground">Genel Başarı Oranı</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Başarılı Yanıtlar</span>
                      <Badge variant="default" className="bg-green-500">
                        {Math.round((stats?.totalConversations || 0) * (stats?.successRate || 0) / 100)}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Başarısız Yanıtlar</span>
                      <Badge variant="destructive">
                        {(stats?.totalConversations || 0) - Math.round((stats?.totalConversations || 0) * (stats?.successRate || 0) / 100)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bots" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle>Bot Performans Karşılaştırması</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topBots.map((bot: BotType, index) => (
                  <div key={bot.id} className="p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium">{bot.name}</h4>
                          <p className="text-xs text-muted-foreground">{bot.description}</p>
                        </div>
                      </div>
                      <Badge variant={bot.status === "active" ? "default" : "secondary"}>
                        {bot.status === "active" ? "Aktif" : bot.status === "training" ? "Eğitim" : "Pasif"}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-semibold text-primary">
                          {Math.floor(Math.random() * 500) + 100}
                        </div>
                        <div className="text-xs text-muted-foreground">Konuşma</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-green-400">
                          {Math.floor(Math.random() * 30) + 70}%
                        </div>
                        <div className="text-xs text-muted-foreground">Başarı</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-orange-400">
                          {Math.floor(Math.random() * 500) + 300}ms
                        </div>
                        <div className="text-xs text-muted-foreground">Yanıt</div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {topBots.length === 0 && (
                  <div className="text-center py-8">
                    <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Henüz bot oluşturmadınız</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Aylık Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <span className="text-sm">Konuşma Artışı</span>
                    <span className="text-green-400 font-semibold">+23%</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <span className="text-sm">Başarı Oranı Artışı</span>
                    <span className="text-blue-400 font-semibold">+5.2%</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <span className="text-sm">Yanıt Süresi İyileşmesi</span>
                    <span className="text-purple-400 font-semibold">-150ms</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="cosmic-border">
              <CardHeader>
                <CardTitle>Gelecek Öngörüler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h4 className="font-medium mb-2">Sonraki Ay</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Mevcut trend devam ederse:
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li>• ~{Math.round((stats?.totalConversations || 0) * 1.23)} konuşma bekleniyor</li>
                      <li>• Başarı oranı %{Math.min(100, Math.round((stats?.successRate || 0) * 1.05))} olabilir</li>
                      <li>• Ortalama yanıt süresi {Math.max(100, Math.round((stats?.avgResponseTime || 800) * 0.85))}ms</li>
                    </ul>
                  </div>
                  
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <h4 className="font-medium text-yellow-400 mb-2">Dikkat</h4>
                    <p className="text-xs text-muted-foreground">
                      Bot eğitimi güncellenmezse başarı oranında düşüş yaşanabilir.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
