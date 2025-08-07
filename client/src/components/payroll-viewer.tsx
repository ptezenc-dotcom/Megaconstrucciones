import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Payroll } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PayrollViewerProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId?: string;
}

export function PayrollViewer({ isOpen, onClose, employeeId }: PayrollViewerProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const { toast } = useToast();

  const { data: payrollRecords, isLoading } = useQuery<Payroll[]>({
    queryKey: ["/api/payroll"],
    retry: false,
    enabled: !!employeeId,
  });

  if (!employeeId) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Error</DialogTitle>
          </DialogHeader>
          <p>Debe completar su perfil de empleado antes de consultar la planilla.</p>
          <Button onClick={onClose}>Cerrar</Button>
        </DialogContent>
      </Dialog>
    );
  }

  const handleDownloadPaystub = () => {
    toast({
      title: "Funcionalidad en desarrollo",
      description: "La descarga de comprobantes estará disponible próximamente",
    });
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `₡${num.toLocaleString('es-CR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const currentPayroll = payrollRecords?.[0]; // Most recent payroll

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Consulta de Planilla</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-medium text-gray-700">Seleccionar período</label>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Seleccionar mes" />
              </SelectTrigger>
              <SelectContent>
                {payrollRecords?.map((record: any) => (
                  <SelectItem key={record.id} value={record.id}>
                    {new Date(record.year, record.month - 1).toLocaleDateString('es-ES', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </SelectItem>
                )) || (
                  <SelectItem value="no-records">No hay registros</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-corporate-blue mx-auto"></div>
              <p className="text-sm text-slate-gray mt-2">Cargando información de planilla...</p>
            </div>
          ) : !payrollRecords || payrollRecords.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <p className="text-slate-gray">No hay registros de planilla disponibles</p>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">
                Detalles de Planilla - {new Date(currentPayroll.year, currentPayroll.month - 1).toLocaleDateString('es-ES', { 
                  year: 'numeric', 
                  month: 'long' 
                }).replace(/^\w/, (c) => c.toUpperCase())}
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-gray">Salario Base:</span>
                  <span className="font-medium">{formatCurrency(currentPayroll.baseSalary)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-gray">Horas Extra:</span>
                  <span className="font-medium">{formatCurrency(currentPayroll.overtime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-gray">Bonificaciones:</span>
                  <span className="font-medium text-green-600">{formatCurrency(currentPayroll.bonuses)}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between">
                  <span className="text-slate-gray">Seguro Social:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(currentPayroll.socialSecurity)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-gray">Impuesto sobre la Renta:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(currentPayroll.taxes)}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Neto:</span>
                  <span className="text-green-600">{formatCurrency(currentPayroll.netSalary)}</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              onClick={handleDownloadPaystub}
              variant="outline"
              className="bg-construction-orange hover:bg-yellow-600 text-white border-construction-orange"
            >
              <Download className="w-4 h-4 mr-2" />
              Descargar Comprobante
            </Button>
            <Button onClick={onClose} variant="outline">
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
