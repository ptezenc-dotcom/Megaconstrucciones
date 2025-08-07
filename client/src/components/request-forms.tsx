import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const certificateRequestSchema = z.object({
  type: z.literal("certificate"),
  description: z.string().min(1, "Debe especificar el motivo"),
  requiredDate: z.string().min(1, "Debe seleccionar una fecha"),
});

const idCardRequestSchema = z.object({
  type: z.literal("id_card"),
  description: z.string().min(1, "Debe especificar el tipo de carnet"),
});

const vacationRequestSchema = z.object({
  type: z.literal("vacation"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Debe seleccionar fecha de inicio"),
  endDate: z.string().min(1, "Debe seleccionar fecha de fin"),
});

interface RequestFormsProps {
  activeModal: string | null;
  setActiveModal: (modal: string | null) => void;
  employeeId?: string;
}

export function RequestForms({ activeModal, setActiveModal, employeeId }: RequestFormsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createRequestMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/requests", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({
        title: "Éxito",
        description: "Solicitud enviada correctamente",
      });
      setActiveModal(null);
    },
    onError: (error) => {
      console.error("Error creating request:", error);
      toast({
        title: "Error",
        description: "Error al enviar la solicitud",
        variant: "destructive",
      });
    },
  });

  // Certificate Request Form
  const certificateForm = useForm<z.infer<typeof certificateRequestSchema>>({
    resolver: zodResolver(certificateRequestSchema),
    defaultValues: {
      type: "certificate",
      description: "",
      requiredDate: "",
    },
  });

  const onCertificateSubmit = (data: z.infer<typeof certificateRequestSchema>) => {
    createRequestMutation.mutate({
      ...data,
      requiredDate: new Date(data.requiredDate),
    });
  };

  // ID Card Request Form
  const idCardForm = useForm<z.infer<typeof idCardRequestSchema>>({
    resolver: zodResolver(idCardRequestSchema),
    defaultValues: {
      type: "id_card",
      description: "",
    },
  });

  const onIdCardSubmit = (data: z.infer<typeof idCardRequestSchema>) => {
    createRequestMutation.mutate(data);
  };

  // Vacation Request Form
  const vacationForm = useForm<z.infer<typeof vacationRequestSchema>>({
    resolver: zodResolver(vacationRequestSchema),
    defaultValues: {
      type: "vacation",
      description: "",
      startDate: "",
      endDate: "",
    },
  });

  const onVacationSubmit = (data: z.infer<typeof vacationRequestSchema>) => {
    createRequestMutation.mutate({
      ...data,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
  };

  if (!employeeId) {
    return (
      <Dialog open={!!activeModal} onOpenChange={() => setActiveModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Error</DialogTitle>
          </DialogHeader>
          <p>Debe completar su perfil de empleado antes de realizar solicitudes.</p>
          <Button onClick={() => setActiveModal(null)}>Cerrar</Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      {/* Certificate Request Modal */}
      <Dialog open={activeModal === "certificate"} onOpenChange={() => setActiveModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Solicitar Carta Laboral</DialogTitle>
          </DialogHeader>
          
          <Form {...certificateForm}>
            <form onSubmit={certificateForm.handleSubmit(onCertificateSubmit)} className="space-y-4">
              <FormField
                control={certificateForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motivo de la solicitud</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Especifique el motivo para la carta laboral..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={certificateForm.control}
                name="requiredDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha requerida</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setActiveModal(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createRequestMutation.isPending}>
                  {createRequestMutation.isPending ? "Enviando..." : "Enviar Solicitud"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ID Card Request Modal */}
      <Dialog open={activeModal === "id-card"} onOpenChange={() => setActiveModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Solicitar Carnet</DialogTitle>
          </DialogHeader>
          
          <Form {...idCardForm}>
            <form onSubmit={idCardForm.handleSubmit(onIdCardSubmit)} className="space-y-4">
              <FormField
                control={idCardForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de carnet</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Carnet nuevo">Carnet nuevo</SelectItem>
                        <SelectItem value="Reposición por pérdida">Reposición por pérdida</SelectItem>
                        <SelectItem value="Renovación">Renovación</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setActiveModal(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createRequestMutation.isPending}>
                  {createRequestMutation.isPending ? "Enviando..." : "Enviar Solicitud"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Vacation Request Modal */}
      <Dialog open={activeModal === "vacation"} onOpenChange={() => setActiveModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Solicitar Vacaciones</DialogTitle>
          </DialogHeader>
          
          <Form {...vacationForm}>
            <form onSubmit={vacationForm.handleSubmit(onVacationSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={vacationForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de inicio</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={vacationForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de fin</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={vacationForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observaciones (opcional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Detalles adicionales sobre la solicitud..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setActiveModal(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createRequestMutation.isPending}>
                  {createRequestMutation.isPending ? "Enviando..." : "Enviar Solicitud"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
