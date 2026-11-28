# Silpanchería El Valle — Gestión inteligente de pedidos, inventario y costos

Prototipo para la **Hackathon Cochabamba 2026**. Conecta el flujo operativo de una silpanchería: desde que el mesero registra un pedido hasta que el inventario se descuenta y el costo de cada plato se recalcula. Incluye una **recomendación de compra con IA** que el administrador compara con una regla tradicional y aprueba o rechaza.

> Datos: 100% sintéticos, tomados del **Paquete de Datos oficial** del reto (`docs/reto/`). No se usan datos personales.

## Problema

En muchos restaurantes de Cochabamba, pedidos, inventario y costos se llevan a mano o en hojas sueltas. Así es difícil saber el costo real de cada plato cuando sube un insumo, se acaba el stock en hora pico y las mermas pasan desapercibidas.

## Usuarios y flujo

| Usuario | Pantalla | Qué hace |
|---|---|---|
| Mesero / Caja | `/mesero` | Registra pedidos en mesa o para llevar y ve el total a cobrar |
| Cocina / Barra | `/cocina` | Ve las comandas de su área en tiempo real y las avanza: Pendiente → En preparación → Listo |
| Administrador | `/admin` | Ve ventas, alertas de stock mínimo y márgenes; actualiza precios de proveedor; revisa las recomendaciones de compra |

## Arquitectura

```
Navegador (Next.js, celular o PC)
  ├─ lee datos + Realtime ──────────► Supabase (clave publicable, solo SELECT por RLS)
  └─ Server Actions ──► servidor Next.js
                          ├─ RPC con clave secreta ──► Postgres: confirmar_pedido, actualizar_precio,
                          │                             avanzar_comanda, reiniciar_demo, vistas de costos
                          └─ Gemini API (JSON estructurado) ──► validación con zod + guardas ──► tabla recomendaciones
```

- **Reglas deterministas en Postgres** (`supabase/migrations/`): `confirmar_pedido` inserta pedido, líneas y comandas y descuenta el inventario **en una sola transacción**, bloqueando las filas de insumos para que los pedidos simultáneos no choquen. Los costos y márgenes se calculan con `numeric` en la vista `costos_productos` ([ADR 0001](docs/adr/0001-calculos-deterministas-en-postgres.md)).
- **Un pedido se divide en comandas por área**: los platos van a Cocina y las bebidas a Barra ([GLOSSARY.md](GLOSSARY.md)).
- **Envases**: 1 envase desechable por plato en pedidos Para llevar.
- **Notas por línea** ("sin ensalada", sabor de la soda): Cocina/Barra las ven en la comanda junto a un cronómetro (ámbar a los 10 min, rojo a los 15). Las notas son informativas: **no** cambian el descuento de inventario, que sigue la receta.
- **Sonidos** sintetizados con Web Audio API (se pueden silenciar desde el encabezado).

## IA: qué módulo la usa y cuál no

| Módulo | ¿IA? | Por qué |
|---|---|---|
| Descuento de inventario, costos y márgenes | **No** | Son reglas exactas: un error aquí cuesta dinero, y la IA puede equivocarse |
| Alertas de stock mínimo | **No** | Es una comparación simple: stock < mínimo |
| **Recomendación de compra** | **Sí (Gemini)** | Debe sopesar varias señales a la vez: consumo en hora pico, historial, mermas, tendencia de precio y fin de semana |

**Comparación con la alternativa sin IA**: para cada insumo en alerta se muestran lado a lado la **regla tradicional** ("reponer hasta 2× el stock mínimo") y la **recomendación de la IA**, con su justificación. El administrador aprueba o rechaza: **ninguna compra se ejecuta sin aprobación humana**.

**Mitigación de errores del modelo** ([ADR 0004](docs/adr/0004-ia-decide-codigo-calcula.md)):
- El modelo recibe números ya calculados por el sistema; no calcula ni inventa datos.
- La salida se pide en JSON con esquema y se valida con zod.
- Guardas deterministas: se rechaza cualquier cantidad negativa, cualquier cantidad mayor a 10× el mínimo, cualquier compra que no llegue al mínimo y cualquier insumo inexistente.
- Si la IA falla, tarda más de 25 s o responde algo inválido, la app muestra solo la regla tradicional con un aviso.

## Evidencia

- `bun run caso-practico` ejecuta el **Caso Práctico oficial** contra la base y verifica: carne 440 g y naranja 500 g (con alerta), costos 12.52 / 17.00 / 10.43 Bs, márgenes 55.3 / 51.4 / 52.6 %, y comandas separadas por área. Los 3 pedidos se envían **en paralelo**.
- `bun test`: casos de prueba de la regla tradicional y de las guardas de la IA.
- `bun run evaluar-ia`: corre la IA sobre escenarios fijos y escribe métricas en `docs/evaluacion-ia.md`.

## Tecnologías

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres 17, Realtime, RLS) · Google Gemini API (`@google/genai`) · zod · Bun · Vercel.

## Instalación y ejecución

Requisitos: [Bun](https://bun.sh) ≥ 1.2 y un proyecto de Supabase.

```bash
bun install
cp .env.example .env.local        # completar las variables
bunx supabase link --project-ref <ref>
bunx supabase db push --remote     # crea el esquema y carga los datos oficiales
bun run dev                        # http://localhost:3000
```

Variables (`.env.example`):

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave publicable (solo lectura) |
| `SUPABASE_SECRET_KEY` | Clave secreta, solo en el servidor |
| `GEMINI_API_KEY` | Clave de Google AI Studio |
| `GEMINI_MODEL` | Modelo (por defecto `gemini-3.5-flash-lite`, con respaldo a `gemini-3.5-flash`) |

## Cómo ejecutar la demo (Caso Práctico)

1. `/admin` → **Reiniciar demo**.
2. `/admin` → Actualizar precio: INS-01 (Carne de res) → **56** Bs/kg. Los márgenes de PROD-01, 02 y 03 bajan.
3. `/mesero` → Pedido #101: Mesa 3, 6 Silpancho Clásico + 4 Jugo de Naranja.
4. `/mesero` → Pedido #102: Para llevar, 4 Silpancho Clásico + 4 Trancapecho + 2 Soda (descuenta 8 envases).
5. `/mesero` → Pedido #103: Mesa 1, 2 Trancapecho + 2 Jugo de Naranja + 2 Soda.
6. `/cocina` → las comandas aparecen solas en Cocina y Barra; se avanzan de estado.
7. `/admin` → alertas en carne (440 g) y naranja (500 g) → **Generar recomendación** → comparar con la regla → **Aprobar**.

Botón **ES/EN** arriba a la derecha: interfaz y justificación de la IA en inglés.

## Limitaciones conocidas

- Sin autenticación: los roles se eligen en la pantalla inicial. El siguiente paso es Supabase Auth con políticas RLS por rol.
- No hay cancelación ni edición de pedidos ([ADR 0002](docs/adr/0002-descuento-al-confirmar-pedido.md)).
- Aprobar una recomendación no registra la compra ni repone el stock.
- Una nota como "sin huevo" no ajusta el inventario.
- Siguientes pasos: tiempo estimado configurable por plato, edición del menú y las recetas desde Admin con historial de cambios, y modo sin conexión (PWA con cola local de pedidos).

## Documentación

[PLAN.md](PLAN.md) · [GLOSSARY.md](GLOSSARY.md) · [docs/adr/](docs/adr/) · Declaración de uso de IA: [docs/DECLARACION_IA.md](docs/DECLARACION_IA.md)
