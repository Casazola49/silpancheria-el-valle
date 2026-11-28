# Plan — Silpanchería El Valle (Hackathon Cochabamba 2026)

## Destino

A las 12:00 del sábado 28 (congelamiento de código): una app desplegada que ejecute de punta a punta el caso práctico oficial (alza de carne → 3 pedidos → cocina/barra → descuento → alertas → margen → recomendación IA vs regla tradicional), con README, Declaración de uso de IA, 5 diapositivas y video de respaldo.

## Notas

- Un solo equipo, una sola computadora.
- Vocabulario: `GLOSSARY.md`. Decisiones con contexto: `docs/adr/`.
- Commits pequeños cada ~15 min (el reglamento exige historial continuo).

## Decisiones tomadas

- **Stack**: Next.js 16 (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase (Postgres + Realtime) + Vercel.
- **Desde cero** sobre plantillas open source estándar, sin hacer fork de un POS/ERP.
- **IA**: opción 1 del reto, compras inteligentes, con Gemini vía AI Studio (ver ADR 0004).
- **Roles sin login**: selector inicial `/mesero`, `/cocina`, `/admin`.
- **Envases**: 1 por plato en pedidos Para llevar; las bebidas no llevan envase.
- **Datos iniciales**: el stock inicial es el stock actual; el historial no se vuelve a descontar (ADR 0003). Botón "Reiniciar demo".
- **Descuento**: al confirmar el pedido, en una transacción SQL (ADR 0001, 0002).
- **Comanda**: cada pedido se divide en una comanda por área; el estado vive en la comanda.
- **Costo del plato**: receta × precio vigente, redondeado en Postgres.
- **Bono +5**: botón ES/EN, solo cuando el flujo principal funcione.

## Cronograma

| Hora | Hito |
|---|---|
| 10:00–10:20 | Repo, esquema SQL + seed + `confirmar_pedido`, Supabase enlazado |
| 10:20–10:55 | Pantalla Mesero (crear pedido) + Cocina/Barra (comandas en vivo) |
| 10:55–11:20 | Panel Admin: stock + alertas, actualizar precio, costos y márgenes |
| 11:20–11:40 | Recomendación IA vs regla tradicional + casos de prueba |
| 11:40–11:50 | Deploy en Vercel, ensayo del caso práctico, grabar video |
| 11:50–12:00 | README, Declaración de IA, ES/EN si sobra tiempo |
| 12:00 | **Congelamiento de código** |
| 12:00–12:30 | 5 diapositivas y ensayo del pitch de 3 min |

## Fuera de alcance

- Autenticación y permisos por rol (se usaría Supabase Auth + RLS).
- Cancelación y edición de pedidos.
- Cobro y facturación.
- Registro de compras y recepción de mercadería (la recomendación solo se aprueba).
