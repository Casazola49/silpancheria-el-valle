# Silpanchería El Valle

Gestión operativa de una silpanchería de Cochabamba: desde que el mesero toma un pedido hasta que el inventario se descuenta y el costo de cada plato se recalcula.

## Menú y recetas

**Producto**:
Ítem del menú oficial que se vende al cliente (3 platos y 2 bebidas), con un precio de venta en Bs y un área destino.
_Avoid_: Plato (cuando se habla de bebidas también), ítem, artículo

**Insumo**:
Materia prima o material que se compra a un proveedor y se consume al preparar productos (incluye el envase desechable).
_Avoid_: Ingrediente (solo dentro de una receta), material, stock

**Receta**:
Lista de insumos y gramajes que consume una unidad de un producto.
_Avoid_: Composición, BOM

**Gramaje**:
Cantidad de un insumo en una receta, en su unidad normalizada (g, ml o unid).
_Avoid_: Porción, medida

**Área**:
Lugar donde se prepara un producto: Cocina (platos) o Barra (bebidas).
_Avoid_: Estación, sector, destino

## Pedidos

**Pedido**:
Solicitud de un cliente registrada por Mesero/Caja, con una modalidad y una o más líneas de productos.
_Avoid_: Orden, venta, ticket

**Modalidad**:
Forma de entrega del pedido: En mesa (con número de mesa) o Para llevar.
_Avoid_: Tipo de pedido, canal

**Comanda**:
Parte de un pedido que corresponde a una sola área; es la unidad que Cocina o Barra ve y avanza de estado.
_Avoid_: Ticket de cocina, orden de cocina

**Estado de comanda**:
Etapa de preparación de una comanda: Pendiente → En preparación → Listo.
_Avoid_: Estado del pedido (el pedido no tiene estado propio)

## Inventario y costos

**Stock**:
Cantidad disponible de un insumo en este momento, en su unidad normalizada.
_Avoid_: Existencias, inventario (para un solo insumo)

**Stock mínimo**:
Nivel de stock por debajo del cual un insumo debe reponerse.
_Avoid_: Punto de reorden, umbral

**Alerta de stock**:
Aviso que aparece cuando el stock de un insumo queda por debajo de su stock mínimo.
_Avoid_: Notificación, warning

**Descuento de inventario**:
Resta del stock de cada insumo según las recetas de un pedido confirmado, más 1 envase por plato si es Para llevar.
_Avoid_: Consumo (ambiguo), salida

**Merma**:
Pérdida registrada de un insumo que no pasó por una venta (descomposición, rotura, recorte, recambio).
_Avoid_: Desperdicio, pérdida

**Consumo teórico**:
Cantidad de insumo que según las recetas debió gastarse en las ventas de un periodo.
_Avoid_: Consumo esperado

**Precio vigente**:
Último precio unitario registrado para un insumo en el historial de precios.
_Avoid_: Precio actual, costo unitario

**Costo del plato**:
Suma de gramaje × precio vigente de cada insumo de la receta de un producto.
_Avoid_: Costo base (es solo el costo calculado con los precios iniciales)

**Margen bruto**:
(Precio de venta − costo del plato) ÷ precio de venta, en porcentaje.
_Avoid_: Ganancia, utilidad

## Recomendaciones

**Recomendación de compra**:
Propuesta de cuánto y cuándo comprar de un insumo; el administrador la aprueba o la rechaza.
_Avoid_: Sugerencia, pedido a proveedor

**Regla tradicional**:
Cálculo fijo sin IA que repone un insumo hasta 2× su stock mínimo; sirve de punto de comparación para la recomendación con IA.
_Avoid_: Baseline, regla simple
