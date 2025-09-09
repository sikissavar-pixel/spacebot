import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, Sparkles, Zap, Globe } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-bg star-field">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-glow">
              <Bot className="text-white h-8 w-8" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                SpaceBot AI
              </h1>
              <p className="text-lg text-muted-foreground">Uzay Çağı Chatbot Yönetim Paneli</p>
            </div>
          </div>
          
          <p className="text-xl text-foreground max-w-2xl mx-auto">
            WordPress ve Jivo entegrasyonu ile üyelik tabanlı metin bot sistemi. 
            Gelişmiş AI teknolojisi ile müşterilerinize 7/24 hizmet verin.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="cosmic-border hover:shadow-lg hover:shadow-primary/20 transition-all">
            <CardContent className="p-6 text-center">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Kolay Entegrasyon</h3>
              <p className="text-muted-foreground text-sm">
                WordPress, Jivo ve diğer platformlara tek kod ile entegre edin
              </p>
            </CardContent>
          </Card>

          <Card className="cosmic-border hover:shadow-lg hover:shadow-accent/20 transition-all">
            <CardContent className="p-6 text-center">
              <Zap className="h-12 w-12 text-accent mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Hızlı Kurulum</h3>
              <p className="text-muted-foreground text-sm">
                Dakikalar içinde botunuzu oluşturun ve eğitmeye başlayın
              </p>
            </CardContent>
          </Card>

          <Card className="cosmic-border hover:shadow-lg hover:shadow-blue-500/20 transition-all">
            <CardContent className="p-6 text-center">
              <Globe className="h-12 w-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Global Erişim</h3>
              <p className="text-muted-foreground text-sm">
                Dünyanın her yerinden botlarınızı yönetin ve izleyin
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-8 py-3 text-lg animate-pulse-glow"
            data-testid="button-login"
          >
            Hemen Başlayın
          </Button>
          <p className="text-sm text-muted-foreground mt-2">
            Ücretsiz hesap oluşturun ve ilk botunuzu 5 dakikada kurun
          </p>
        </div>
      </div>
    </div>
  );
}
