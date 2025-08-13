import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { Request, Employee } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  HardHat, 
  Users, 
  Clock, 
  Calendar, 
  UserPlus, 
  LogOut,
  BarChart3,
  FileText,
  Gauge
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { EmployeeProfileForm } from "@/components/employee-profile-form";
import { RequestsChart, DepartmentsChart } from "@/components/charts";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function HRDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState("overview");
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalEmployees: number;
    pendingRequests: number;
    newHires: number;
  }>({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: requests, isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    retry: false,
  });

  const { data: employees, isLoading: employeesLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
    retry: false,
  });

  // Redirect to home if not authenticated or not HR
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "hr")) {
      toast({
        title: "Unauthorized",
        description: "Access denied. Redirecting to login...",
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
              <h1 className="text-xl font-semibold text-gray-900">MegaConstrucciones - Panel HR</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-gray">
                {user?.firstName} {user?.lastName} - HR
              </span>
              {user?.profileImageUrl && (
                <img 
                  src={user.profileImageUrl} 
                  alt="Perfil HR" 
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

      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="w-64 bg-white shadow-sm min-h-screen">
          <nav className="mt-8">
            <div className="px-4 space-y-2">
              <Button
                variant={activeView === "overview" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveView("overview")}
              >
                <Gauge className="w-4 h-4 mr-2" />
                Resumen
              </Button>
              <Button
                variant={activeView === "employees" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveView("employees")}
              >
                <Users className="w-4 h-4 mr-2" />
                Empleados
              </Button>
              <Button
                variant={activeView === "requests" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveView("requests")}
              >
                <FileText className="w-4 h-4 mr-2" />
                Solicitudes
              </Button>
              <Button
                variant={activeView === "reports" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveView("reports")}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Reportes
              </Button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {activeView === "overview" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Panel de Control - Recursos Humanos</h2>
              
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-gray">Total Empleados</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {statsLoading ? "..." : stats?.totalEmployees || 0}
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-corporate-blue" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-gray">Solicitudes Pendientes</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {statsLoading ? "..." : stats?.pendingRequests || 0}
                        </p>
                      </div>
                      <Clock className="w-8 h-8 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-gray">En Vacaciones</p>
                        <p className="text-2xl font-bold text-gray-900">0</p>
                      </div>
                      <Calendar className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-gray">Nuevas Contrataciones</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {statsLoading ? "..." : stats?.newHires || 0}
                        </p>
                      </div>
                      <UserPlus className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <RequestsChart />
                <DepartmentsChart />
              </div>

              {/* Recent Activity */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad Reciente</h3>
                  {requestsLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-corporate-blue mx-auto"></div>
                    </div>
                  ) : !requests || requests.length === 0 ? (
                    <p className="text-slate-gray text-center py-4">No hay actividad reciente</p>
                  ) : (
                    <div className="space-y-4">
                      {requests.slice(0, 5).map((request: any) => (
                        <div key={request.id} className="flex items-start space-x-3">
                          <UserPlus className="w-5 h-5 text-green-500 mt-1" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              Nueva solicitud de {request.type === "certificate" ? "carta laboral" : 
                              request.type === "id_card" ? "carnet" : request.type}
                            </p>
                            <p className="text-xs text-slate-gray">
                              {new Date(request.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeView === "employees" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Gestión de Empleados</h2>
                <Button onClick={() => setShowEmployeeForm(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nuevo Empleado
                </Button>
              </div>

              {employeesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-corporate-blue mx-auto"></div>
                </div>
              ) : !employees || employees.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-slate-gray text-center py-8">No hay empleados registrados</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {employees.map((employee: any) => (
                    <Card key={employee.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-4 mb-4">
                          {employee.profilePhotoUrl ? (
                            <img 
                              src={employee.profilePhotoUrl} 
                              alt={employee.fullName}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-corporate-blue flex items-center justify-center">
                              <span className="text-white font-medium">
                                {employee.fullName.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div>
                            <h3 className="font-semibold text-gray-900">{employee.fullName}</h3>
                            <p className="text-sm text-slate-gray">{employee.position}</p>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Departamento:</span> {employee.department}</p>
                          <p><span className="font-medium">Teléfono:</span> {employee.phone || "No registrado"}</p>
                          <p><span className="font-medium">Ingreso:</span> {new Date(employee.startDate).toLocaleDateString()}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeView === "requests" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Gestión de Solicitudes</h2>

              {requestsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-corporate-blue mx-auto"></div>
                </div>
              ) : !requests || requests.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-slate-gray text-center py-8">No hay solicitudes registradas</p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {requests.map((request: any) => (
                        <div key={request.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div>
                              <p className="font-medium text-gray-900">
                                {request.type === "certificate" && "Carta Laboral"}
                                {request.type === "id_card" && "Carnet de Empleado"}
                                {request.type === "vacation" && "Vacaciones"}
                                {request.type === "permission" && "Permiso"}
                              </p>
                              <p className="text-sm text-slate-gray">
                                Solicitado el {new Date(request.createdAt).toLocaleDateString()}
                              </p>
                              {request.description && (
                                <p className="text-sm text-slate-gray mt-1">{request.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge variant={getStatusBadgeVariant(request.status)}>
                              {request.status === "pending" && "Pendiente"}
                              {request.status === "approved" && "Aprobado"}
                              {request.status === "rejected" && "Rechazado"}
                            </Badge>
                            {request.status === "pending" && (
                              <div className="space-x-2">
                                <Button size="sm" variant="outline" className="text-green-600 border-green-600">
                                  Aprobar
                                </Button>
                                <Button size="sm" variant="outline" className="text-red-600 border-red-600">
                                  Rechazar
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeView === "reports" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Reportes y Análisis</h2>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-slate-gray text-center py-8">Módulo de reportes en desarrollo</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Employee Profile Form Modal */}
      {showEmployeeForm && (
        <EmployeeProfileForm 
          isOpen={showEmployeeForm}
          onClose={() => setShowEmployeeForm(false)}
        />
      )}
    </div>
  );
}
