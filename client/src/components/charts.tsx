import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Employee } from "@shared/schema";

export function RequestsChart() {
  // For now, we'll show a placeholder since we don't have chart.js integrated
  // In a real implementation, you would use Recharts or integrate Chart.js
  
  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Solicitudes por Mes</h3>
        <div className="h-[200px] bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-corporate-blue rounded-full mx-auto mb-3 flex items-center justify-center">
              <span className="text-white font-bold text-lg">📊</span>
            </div>
            <p className="text-sm text-slate-gray">Gráfico de solicitudes mensuales</p>
            <p className="text-xs text-slate-gray mt-1">Datos actualizándose...</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DepartmentsChart() {
  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
    retry: false,
  });

  // Count employees by department
  const departmentCounts = employees?.reduce((acc: Record<string, number>, employee: Employee) => {
    acc[employee.department] = (acc[employee.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Empleados por Departamento</h3>
        
        {Object.keys(departmentCounts).length === 0 ? (
          <div className="h-[200px] bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-construction-orange rounded-full mx-auto mb-3 flex items-center justify-center">
                <span className="text-white font-bold text-lg">🏢</span>
              </div>
              <p className="text-sm text-slate-gray">No hay datos de departamentos</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(departmentCounts).map(([department, count]) => (
              <div key={department} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {department.replace('_', ' ')}
                </span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-corporate-blue rounded-full"
                      style={{ 
                        width: `${Math.max((count as number) / Math.max(...Object.values(departmentCounts)) * 100, 10)}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{count as number}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
