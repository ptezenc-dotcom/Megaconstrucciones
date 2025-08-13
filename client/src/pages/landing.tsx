import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HardHat } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-corporate-blue to-corporate-light py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md shadow-2xl">
        <CardContent className="pt-8 pb-8 px-8">
          <div className="text-center">
            <HardHat className="w-16 h-16 text-construction-orange mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900">MegaConstrucciones</h1>
            <p className="mt-2 text-sm text-slate-gray">Sistema de Recursos Humanos</p>
          </div>
          
          <div className="mt-8">
            <Button 
              onClick={handleLogin}
              className="w-full py-3 text-sm font-medium bg-corporate-blue hover:bg-blue-700 text-white"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Iniciar Sesión
            </Button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-gray">
              Acceso seguro para empleados y personal de recursos humanos
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
