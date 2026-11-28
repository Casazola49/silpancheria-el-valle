# Declaración de uso de IA — Silpanchería El Valle

Declaración breve según §5 del Reglamento (Hackathon Cochabamba 2026). El equipo entiende y defiende todo lo presentado.

## 1. Herramientas de IA utilizadas

| Herramienta | Uso |
|---|---|
| Claude Code (Opus 5.5) | Arquitectura, SQL, código, pruebas, README, GLOSSARY, ADRs y despliegue |
| pi con modelos de OpenCode Go | Esta declaración e impacto/viabilidad |
| Antigravity (Gemini) | Diseño del pitch; sistema de diseño visual y portada; motor de sonidos (Web Audio); **imágenes del menú e insumos generadas con IA**; corrección del cliente Supabase/Realtime |
| Gemini API (Google AI Studio), **dentro de la app** | Recomendación de compras |

## 2. Para qué se utilizaron

- **Código**: esquema Postgres, `confirmar_pedido`, vistas de costos, pantallas Next.js y guardas (Claude Code).
- **Documentación**: README, GLOSSARY y ADR 0001–0004 (Claude Code); esta declaración e impacto/viabilidad (pi + OpenCode Go).
- **Diseño del pitch**: 5 diapositivas y guion de la demo de 3 min (Antigravity).
- **Interfaz y recursos**: componentes visuales, sonidos sintetizados con Web Audio API (sin archivos de audio de terceros) e imágenes de platos, bebidas e insumos **generadas con IA** en Antigravity; no se usaron fotos con derechos de autor (Antigravity).
- **Recomendación en el producto**: Gemini propone cuánto y cuándo comprar, con justificación, frente a la regla tradicional. Único módulo con IA en ejecución.

## 3. Qué partes fueron decididas, diseñadas o implementadas directamente por el equipo

- **Decisiones de `PLAN.md`**: stack Next.js 16 + TypeScript + Tailwind + Supabase + Vercel; desde cero, sin fork de POS/ERP; opción 1 de IA con Gemini; roles sin login; 1 envase por plato en Para llevar; stock inicial = stock actual, historial sin re-descontar y "Reiniciar demo"; descuento al confirmar en una transacción SQL; una comanda por área; costo = receta × precio vigente redondeado en Postgres; ES/EN solo si el flujo principal funciona. También alcance y cronograma.
- **ADR 0001–0004**: cálculos deterministas en Postgres, descuento al confirmar, historial como dato y "la IA recomienda; el código calcula y valida".
- **Caso práctico**: el equipo definió y revisa `scripts/caso-practico.ts`, que corre el escenario oficial contra la base real (3 pedidos en paralelo) y verifica carne 440 g y naranja 500 g con alerta, costos 12.52 / 17.00 / 10.43 Bs, márgenes 55.3 / 51.4 / 52.6 % y comandas 3/3. Cada valor se contrastó con el Paquete de Datos oficial.

## 4. Riesgos identificados y cómo se mitigaron

| Riesgo | Mitigación |
|---|---|
| Alucinaciones | La IA **no calcula**: recibe números ya calculados, el código calcula y la IA solo recomienda (ADR 0004). |
| Salida inválida | JSON con esquema + zod y guardas: no negativa, ≤ 10× el mínimo, que llegue al mínimo, insumo existente. |
| Fallo de la API | Respaldo con la **regla tradicional** (2× el stock mínimo) y aviso si falla, tarda > 12 s (se intenta un segundo modelo) o responde inválido. |
| Decisiones sin control | **Aprobación humana obligatoria** del administrador (*human-in-the-loop*); ninguna compra se ejecuta sola. |
| Derechos de autor | Imágenes generadas con IA y sonidos sintetizados en código: no se usó contenido de terceros. |
| Privacidad y fuentes | Datos **100 % sintéticos del Paquete oficial** (`docs/reto/`), fuentes indicadas, sin datos personales. |
| Redondeo de JavaScript | `(9.545).toFixed(2)` = `9.54` vs `9.55` oficial (Trancapecho): error detectado y evitado con `numeric` + `round()` en Postgres, en una sola transacción (ADR 0001). |
