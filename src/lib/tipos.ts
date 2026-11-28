export type Area = "Cocina" | "Barra";
export type Modalidad = "Mesa" | "Para llevar";
export type EstadoComanda = "Pendiente" | "En preparación" | "Listo";

export type Producto = { id: string; nombre: string; categoria: string; area: Area; precio_venta: number };
export type LineaPedido = { producto_id: string; cantidad: number; nota?: string };
export type Alerta = { insumo_id: string; nombre: string; stock: number; stock_minimo: number; unidad: string };
export type ResultadoPedido = { pedido_id: number; numero: number; total: number; alertas: Alerta[] };

export type EstadoInsumo = {
  insumo_id: string; nombre: string; unidad: string; stock: number; stock_minimo: number;
  en_alerta: boolean; precio_vigente: number; proveedor_id: string;
};
export type CostoProducto = {
  producto_id: string; nombre: string; area: Area; precio_venta: number; costo_base: number;
  costo_actual: number; margen_base: number; margen_actual: number;
};
export type Recomendacion = {
  id: number; creado_en: string; insumo_id: string; cantidad_regla: number; cantidad_ia: number | null;
  justificacion_ia: string | null; urgencia: string | null; modelo: string | null; error_ia: string | null;
  estado: "pendiente" | "aprobada" | "rechazada";
};
