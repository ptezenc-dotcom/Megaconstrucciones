import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { Request } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HardHat, Tag, CreditCard, DollarSign, Calendar, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { RequestForms } from "@/components/request-forms";
import { PayrollViewer } from "@/components/payroll-viewer";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EmployeeDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const { data: requests, isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    retry: false,
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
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
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-corporate-blue"></div>
      </div>
    );
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <HardHat className="w-8 h-8 text-construction-orange mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">MegaConstrucciones</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-gray">
                {user?.employee?.fullName || `${user?.firstName} ${user?.lastName}`}
              </span>
              {user?.profileImageUrl && (
                <img 
                  src={user.profileImageUrl} 
                  alt="Perfil" 
                  className="w-8 h-8 rounded-full object-cover" 
                />
              )}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
                className="text-slate-gray hover:text-gray-900"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Bienvenido, {user?.employee?.fullName || user?.firstName}
            </h2>
            <p className="text-slate-gray">
              Puesto: <span className="font-medium">{user?.employee?.position || "No asignado"}</span>
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveModal("certificate")}>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Tag className="w-8 h-8 text-corporate-blue mr-4" />
                <div>
                  <h3 className="font-semibold text-gray-900">Carta Laboral</h3>
                  <p className="text-sm text-slate-gray">Solicitar certificado</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveModal("id-card")}>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <CreditCard className="w-8 h-8 text-construction-orange mr-4" />
                <div>
                  <h3 className="font-semibold text-gray-900">Carnet</h3>
                  <p className="text-sm text-slate-gray">Solicitar carnet</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveModal("payroll")}>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <DollarSign className="w-8 h-8 text-green-600 mr-4" />
                <div>
                  <h3 className="font-semibold text-gray-900">Planilla</h3>
                  <p className="text-sm text-slate-gray">Ver pagos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveModal("vacation")}>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Calendar className="w-8 h-8 text-blue-600 mr-4" />
                <div>
                  <h3 className="font-semibold text-gray-900">Vacaciones</h3>
                  <p className="text-sm text-slate-gray">Solicitar permisos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Requests */}
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Solicitudes Recientes</h3>
            {requestsLoading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-corporate-blue mx-auto"></div>
              </div>
            ) : !requests || requests.length === 0 ? (
              <p className="text-slate-gray text-center py-4">No hay solicitudes registradas</p>
            ) : (
              <div className="space-y-3">
                {requests.slice(0, 5).map((request: any) => (
                  <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      {request.type === "certificate" && <Tag className="w-5 h-5 text-corporate-blue mr-3" />}
                      {request.type === "id_card" && <CreditCard className="w-5 h-5 text-construction-orange mr-3" />}
                      {request.type === "vacation" && <Calendar className="w-5 h-5 text-blue-600 mr-3" />}
                      <div>
                        <p className="font-medium text-gray-900">
                          {request.type === "certificate" && "Carta Laboral"}
                          {request.type === "id_card" && "Carnet de Empleado"}
                          {request.type === "vacation" && "Vacaciones"}
                          {request.type === "permission" && "Permiso"}
                        </p>
                        <p className="text-sm text-slate-gray">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getStatusBadgeVariant(request.status)}>
                      {request.status === "pending" && "Pendiente"}
                      {request.status === "approved" && "Aprobado"}
                      {request.status === "rejected" && "Rechazado"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <RequestForms 
        activeModal={activeModal} 
        setActiveModal={setActiveModal}
        employeeId={user?.employee?.id}
      />
      
      {activeModal === "payroll" && (
        <PayrollViewer 
          isOpen={true} 
          onClose={() => setActiveModal(null)}
          employeeId={user?.employee?.id}
        />
      )}
    </div>
  );
}
