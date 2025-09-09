import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Settings, User, Bell, Shield, CreditCard, LogOut, Save } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Settings state
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    marketing: true,
  });
  
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    dataCollection: false,
    analytics: true,
  });

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleSaveNotifications = () => {
    // In a real app, this would save to the backend
    toast({
      title: "Ayarlar Kaydedildi",
      description: "Bildirim tercihleri başarıyla güncellendi",
    });
  };

  const handleSavePrivacy = () => {
    // In a real app, this would save to the backend
    toast({
      title: "Ayarlar Kaydedildi",
      description: "Gizlilik ayarları başarıyla güncellendi",
    });
  };

  const initials = user?.firstName && user?.lastName 
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Ayarlar
        </h2>
        <p className="text-muted-foreground">Hesap ayarlarınızı ve tercihlerinizi yönetin</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
          <TabsTrigger value="privacy">Gizlilik</TabsTrigger>
          <TabsTrigger value="billing">Faturalandırma</TabsTrigger>
          <TabsTrigger value="advanced">Gelişmiş</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2 text-primary" />
                Profil Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <h4 className="text-lg font-medium">
                    {user?.firstName || user?.lastName 
                      ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
                      : "Kullanıcı"
                    }
                  </h4>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                  <Button variant="outline" size="sm" data-testid="button-change-avatar">
                    Profil Fotoğrafı Değiştir
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Profile Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Ad</Label>
                  <Input 
                    id="firstName" 
                    defaultValue={user?.firstName || ""} 
                    data-testid="input-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Soyad</Label>
                  <Input 
                    id="lastName" 
                    defaultValue={user?.lastName || ""} 
                    data-testid="input-last-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    defaultValue={user?.email || ""} 
                    disabled
                    className="bg-muted"
                    data-testid="input-email"
                  />
                  <p className="text-xs text-muted-foreground">
                    E-posta adresi değiştirilemez
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Saat Dilimi</Label>
                  <Input 
                    id="timezone" 
                    defaultValue="Europe/Istanbul" 
                    data-testid="input-timezone"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button className="bg-primary hover:bg-primary/90" data-testid="button-save-profile">
                  <Save className="h-4 w-4 mr-2" />
                  Değişiklikleri Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2 text-accent" />
                Bildirim Tercihleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>E-posta Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Bot aktiviteleri ve önemli güncellemeler
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.email} 
                    onCheckedChange={(checked) => setNotifications({...notifications, email: checked})}
                    data-testid="switch-email-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Push Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Tarayıcı bildirimleri
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.push} 
                    onCheckedChange={(checked) => setNotifications({...notifications, push: checked})}
                    data-testid="switch-push-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>SMS Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Kritik uyarılar için SMS
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.sms} 
                    onCheckedChange={(checked) => setNotifications({...notifications, sms: checked})}
                    data-testid="switch-sms-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Pazarlama E-postaları</Label>
                    <p className="text-sm text-muted-foreground">
                      Yeni özellikler ve kampanyalar
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.marketing} 
                    onCheckedChange={(checked) => setNotifications({...notifications, marketing: checked})}
                    data-testid="switch-marketing-notifications"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleSaveNotifications}
                  className="bg-accent hover:bg-accent/90"
                  data-testid="button-save-notifications"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Bildirimi Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2 text-green-400" />
                Gizlilik Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Profil Görünürlüğü</Label>
                    <p className="text-sm text-muted-foreground">
                      Profilinizi diğer kullanıcılar görebilsin
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.profileVisible} 
                    onCheckedChange={(checked) => setPrivacy({...privacy, profileVisible: checked})}
                    data-testid="switch-profile-visible"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Veri Toplama</Label>
                    <p className="text-sm text-muted-foreground">
                      Analitik ve iyileştirme amaçlı veri toplama
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.dataCollection} 
                    onCheckedChange={(checked) => setPrivacy({...privacy, dataCollection: checked})}
                    data-testid="switch-data-collection"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Kullanım Analitikleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Uygulama kullanım istatistikleri
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.analytics} 
                    onCheckedChange={(checked) => setPrivacy({...privacy, analytics: checked})}
                    data-testid="switch-analytics"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleSavePrivacy}
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-save-privacy"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Gizlilik Ayarlarını Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="h-5 w-5 mr-2 text-blue-400" />
                Faturalandırma
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Plan */}
              <div className="p-4 bg-gradient-to-r from-accent/20 to-primary/20 rounded-lg border border-accent/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">Pro Plan</h4>
                    <p className="text-sm text-muted-foreground">Sınırsız bot ve konuşma</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">₺299</div>
                    <div className="text-sm text-muted-foreground">/ay</div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3">
                <h4 className="font-medium">Ödeme Yöntemi</h4>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-5 bg-gradient-to-r from-blue-600 to-blue-400 rounded"></div>
                    <span className="text-sm">**** **** **** 1234</span>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-change-payment">
                    Değiştir
                  </Button>
                </div>
              </div>

              {/* Billing History */}
              <div className="space-y-3">
                <h4 className="font-medium">Fatura Geçmişi</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Aralık 2024</div>
                      <div className="text-xs text-muted-foreground">Pro Plan</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">₺299</div>
                      <Button variant="ghost" size="sm" data-testid="button-download-invoice">
                        İndir
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Kasım 2024</div>
                      <div className="text-xs text-muted-foreground">Pro Plan</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">₺299</div>
                      <Button variant="ghost" size="sm" data-testid="button-download-invoice">
                        İndir
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button variant="outline" data-testid="button-cancel-subscription">
                  Aboneliği İptal Et
                </Button>
                <Button className="bg-primary hover:bg-primary/90" data-testid="button-upgrade-plan">
                  Planı Yükselt
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Card className="cosmic-border">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2 text-orange-400" />
                Gelişmiş Ayarlar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* API Settings */}
              <div className="space-y-3">
                <h4 className="font-medium">API Ayarları</h4>
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Anahtarı</Label>
                  <div className="flex space-x-2">
                    <Input 
                      id="apiKey" 
                      type="password" 
                      value="sk-***************************" 
                      disabled
                      className="bg-muted"
                      data-testid="input-api-key"
                    />
                    <Button variant="outline" data-testid="button-regenerate-api-key">
                      Yenile
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    API anahtarınızı güvenli tutun ve kimseyle paylaşmayın
                  </p>
                </div>
              </div>

              <Separator />

              {/* Data Export */}
              <div className="space-y-3">
                <h4 className="font-medium">Veri Dışa Aktarma</h4>
                <p className="text-sm text-muted-foreground">
                  Verilerinizi JSON formatında indirin
                </p>
                <div className="flex space-x-2">
                  <Button variant="outline" data-testid="button-export-bots">
                    Botları Dışa Aktar
                  </Button>
                  <Button variant="outline" data-testid="button-export-conversations">
                    Konuşmaları Dışa Aktar
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Danger Zone */}
              <div className="space-y-3">
                <h4 className="font-medium text-red-400">Tehlikeli Bölge</h4>
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <h5 className="font-medium text-red-400 mb-2">Hesabı Sil</h5>
                  <p className="text-sm text-muted-foreground mb-3">
                    Bu işlem geri alınamaz. Tüm botlarınız, konuşmalarınız ve verileriniz kalıcı olarak silinecektir.
                  </p>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    data-testid="button-delete-account"
                  >
                    Hesabı Kalıcı Olarak Sil
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logout */}
          <Card className="cosmic-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Oturumu Kapat</h4>
                  <p className="text-sm text-muted-foreground">
                    Tüm cihazlarda oturumunuzu kapatın
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Çıkış Yap
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
