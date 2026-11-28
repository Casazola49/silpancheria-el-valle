# Impacto y viabilidad — Silpanchería El Valle

Criterios **C** (Problema, Impacto y Validación, 20 pts) y **F** (Viabilidad y Sostenibilidad, 10 pts) del Reglamento.

> **Convención**: todo número marcado **supuesto** es una estimación del equipo para dimensionar el beneficio; no es una medición en campo ni un resultado prometido. Los valores sin esa marca provienen del **Paquete de Datos oficial** (`docs/reto/`) y del caso práctico. Cada supuesto indica de dónde sale y puede reemplazarse por los datos reales del local.

## A) Impacto con supuestos explícitos

**Contexto**: silpanchería mediana de Cochabamba, 5 productos (3 platos y 2 bebidas), 13 insumos, 2 áreas (Cocina/Barra), con pedidos, inventario y costos hoy en hojas dispersas (Desafío, §1).

### Supuestos base

| # | Supuesto | Valor | De dónde sale |
|---|---|---|---|
| S1 | Volumen de Silpancho Clásico | **40 platos/día** | El caso práctico consume 10 PROD-01 en 3 pedidos de hora pico; se supone ese pico repetido ~4 veces por jornada. |
| S2 | Jornadas | **30 días/mes, 6 días/semana** | Convención comercial; ajustable al calendario real del local. |
| S3 | Cambios de precio por semana | **2** | `04_Precios_Historicos`: 10 registros (PH-01…PH-10) entre el 6 y el 27 de noviembre ≈ 3/semana; se toma 2 como supuesto conservador. |
| S4 | Recalcular costos a mano | **3 min/producto** | Cada plato tiene ~9 insumos en su receta (`02_Recetas`): buscar precio vigente, multiplicar gramaje, sumar y calcular margen. |
| S5 | Cuadre manual de stock y mermas | **20 min/día** | 13 insumos y 6 mermas (`07_Mermas`) que hoy se asientan a mano. |
| S6 | Mermas detectadas el mismo turno sin sistema | **~50 %** | Supuesto: solo se registran las pérdidas evidentes; el resto aparece en el recuento de cierre. |
| S7 | Cobertura con el sistema | **~90 %** | Supuesto: el consumo teórico por recetas se compara contra el stock en cada pedido. No es una medición. |
| S8 | Quiebres en hora pico por semana | **2** | Los 2 insumos que entran en alerta en el caso oficial (INS-01 carne, INS-11 naranja) × 1 reposición tardía por semana. |

### Métricas estimadas

| Métrica | Estimación | Cómo se llega | Supuestos |
|---|---|---|---|
| Horas/semana ahorradas en calcular costos a mano | **≈ 2,5 h/semana** | Recálculo: 5 productos × 3 min × 2 cambios = 30 min; cuadre: 20 min × 6 días = 120 min. Total 150 min, que pasan a ser automáticos con la vista `costos_productos` y las alertas de stock mínimo. | S2–S5 |
| Mermas detectadas antes (mismo turno) | **de ~50 % a ~90 %** | 6 mermas en 6 días (`MER-01…06`, 22–27 nov) ≈ 1/día → ~6 por semana: de ~3 a ~5,4 detectadas el mismo día. | S6, S7 |
| Quiebres de stock evitados en hora pico | **≈ 2/semana (≈ 8/mes)** | Tras los 3 pedidos oficiales quedan 440 g de carne (< mínimo 1.500 g) y 500 g de naranja (< mínimo 2.000 g): alcanzan para ~3 Silpanchos y 1 jugo más. La alerta anticipa la compra antes del pico siguiente. | S2, S8 |
| Bs/mes protegidos al detectar caídas de margen | **hasta ≈ 1.344 Bs/mes** | Ver ejemplo real abajo. Es la exposición detectable, no la recuperación garantizada: depende de que el dueño ajuste el precio de venta o negocie con el proveedor. | S1, S2 |

### Ejemplo real del reto (datos oficiales, sin supuestos)

| Dato | Valor |
|---|---|
| Carne INS-01 | 48,00 → 56,00 Bs/kg (**+16,67 %**, PH-04) |
| Costo PROD-01 Silpancho Clásico | 11,40 → **12,52 Bs** (+1,12 Bs) |
| Margen bruto PROD-01 | **59,3 % → 55,3 %** (precio de venta 28,00 Bs sin cambios) |

**Cálculo con S1 y S2**: `1,12 Bs × 40 platos/día × 30 días = 1.344 Bs/mes` de margen perdido si nadie se da cuenta. El panel `/admin` muestra la caída al registrar el precio nuevo, el mismo día del alza; también caen PROD-02 (+1,60 Bs; 56,0 % → 51,4 %) y PROD-03 (+0,88 Bs; 56,6 % → 52,6 %). Detectar tarde un mes completo es justamente el escenario que se quiere evitar.

> **Validación**: `bun run caso-practico` verifica esos costos y márgenes contra la base real y `bun test` cubre la regla tradicional y las guardas. Los supuestos S1–S8 deben reemplazarse por los números reales del local antes de usar estas cifras en una decisión comercial.

## B) Viabilidad y costos

### Infraestructura en plan gratuito

| Componente | Plan | Costo | Límite a vigilar |
|---|---|---|---|
| Postgres, Realtime, RLS | Supabase **Free** | **USD 0/mes** (supuesto: dentro de cuota) | Pausa por inactividad, ancho de banda y tamaño de base |
| App Next.js + Server Actions | Vercel **Hobby** | **USD 0/mes** (supuesto: dentro de cuota) | Uso no comercial y límites de invocaciones |
| Recomendación de compra | Gemini API, **tier gratuito** de Google AI Studio | **USD 0/mes** (supuesto: dentro de cuota) | RPM/RPD y disponibilidad del modelo |
| **Total MVP** | — | **USD 0/mes** | Dominio propio, opcional (supuesto) |

### Tokens por recomendación

Supuesto por llamada: **~2.000 tokens de entrada + ~500 de salida = 2.500 tokens** (contexto de los 13 insumos con stock, consumo, mermas y tendencia de precio, más el JSON de salida).

| Recomendaciones/día (supuesto) | Tokens/día | Tokens/mes (30 días) | Entrada / salida al mes |
|---|---|---|---|
| 5 | 12.500 | 375.000 | 300.000 / 75.000 |
| **20 (caso base)** | 50.000 | **1.500.000** | 1.200.000 / 300.000 |
| 50 | 125.000 | 3.750.000 | 3.000.000 / 750.000 |

La app solo llama a la IA cuando el administrador pulsa "Generar recomendación": **no hay consumo por pedido ni por comanda**, y el gasto escala con decisiones humanas, no con el volumen de ventas.

### Si se pasa a planes pagos

> Todos los precios de esta tabla son **supuestos de referencia** para dimensionar; deben verificarse en las tarifas oficiales vigentes de cada proveedor antes de presupuestar. No se presentan como información verificada.

| Concepto | Supuesto de costo | Escenario 20 rec/día |
|---|---|---|
| Supabase Pro | ~USD 25/mes | USD 25 |
| Vercel Pro | ~USD 20/mes por usuario | USD 20 |
| Gemini API de pago | ~USD 0,10/M tokens de entrada + ~USD 0,40/M de salida (supuesto de orden de magnitud, modelo Flash) | 1,2 M × 0,10 + 0,3 M × 0,40 = **~USD 0,24/mes** |
| **Total** | ~USD 45/mes fijos + tokens | **~USD 45,24/mes** (equivalente en Bs al tipo de cambio vigente, supuesto no fijado aquí) |

Aun con 50 recomendaciones/día los tokens rondan ~USD 0,60/mes: **el costo dominante es la infraestructura, no la IA**. Para una silpanchería, el freno real es la adopción y el mantenimiento, no la factura de tokens.

### Quién la usa y cómo se mantiene después del evento

| Perfil | Pantalla | Uso diario | Tarea de mantenimiento |
|---|---|---|---|
| Dueño / administrador | `/admin` | Ver márgenes y alertas, aprobar o rechazar compras | **Cargar precios** de proveedor (`actualizar_precio`), ajustar stock mínimo, **actualizar el menú y las recetas** cuando cambie un plato o un gramaje |
| Mesero / Caja | `/mesero` | Registrar pedidos en mesa o Para llevar, ver el total | Dar de alta productos nuevos en el catálogo junto con el dueño |
| Cocina / Barra | `/cocina` | Avanzar comandas Pendiente → En preparación → Listo | Avisar cambios de área destino o de receta |

**Rutina sugerida (supuesto)**: al recibir mercadería, cargar el precio vigente; semanalmente revisar mermas y stock mínimo; ante un cambio de menú, editar recetas —son datos, no código— y correr `bun run caso-practico` y `bun test` como regresión. El esquema y el seed viven en `supabase/migrations/`, el despliegue es continuo en Vercel y las claves de Supabase y Gemini se gestionan como variables de entorno que deben rotarse.

**Límite actual**: no hay autenticación (los roles se eligen en la pantalla inicial, según `PLAN.md`). Para operación real hace falta Supabase Auth + RLS por rol.

## C) Escalabilidad

| Eje | Siguiente paso | Por qué es alcanzable |
|---|---|---|
| Varias sucursales | `sucursal_id` en pedidos, inventario y precios; stock y precio vigente por local; RLS por sucursal; panel consolidado | El costo ya es una vista sobre recetas × precio vigente; agregar una dimensión no cambia la regla determinista |
| Más productos e insumos | Cargar filas en `productos`, `recetas` e `insumos`; `costos_productos` recalcula sola | Menú y recetas son **datos**, no código: el caso oficial tiene 5 productos y 13 insumos, pero la lógica no está fija a ese número |
| Autenticación y permisos | **Supabase Auth + RLS** con roles dueño/administrador, mesero y cocina/barra | Es el "fuera de alcance" explícito de `PLAN.md`; la clave secreta ya queda solo en el servidor |
| Volumen y concurrencia | Índices por fecha/insumo, partición del historial, Realtime por área, caché de recomendaciones | `confirmar_pedido` ya descuenta en una sola transacción con bloqueo de filas (ADR 0001), base para crecer sin condiciones de carrera |
| Costo por sucursal | Planes por proyecto/usuario, no por transacción; los tokens crecen linealmente con las recomendaciones | Ver tabla de costos: 50 rec/día ≈ USD 0,60/mes en tokens |

**Sostenibilidad**: el prototipo no exige un ERP ni hardware propio; corre en servicios administrados con tier gratuito, y el mantenimiento es la carga de datos (precios, menú, recetas) que el dueño ya hace hoy, pero en un único lugar y con cálculo automático.
