# Pitch y Demo en Vivo — Silpanchería El Valle

Material de presentación para la **Hackathon Cochabamba 2026** (máximo 5 diapositivas, 3:00 de pitch/demo en vivo y 2:00 de preguntas del jurado). Todo el contenido está alineado con `PLAN.md`, `GLOSSARY.md`, `docs/adr/0001–0004`, `docs/IMPACTO_Y_VIABILIDAD.md`, `docs/DECLARACION_IA.md` y el **Paquete de Datos oficial** (`docs/reto/`).

---

## Parte 1 — Las 5 diapositivas

### Diapositiva 1: El problema en Cochabamba — gestionar a ciegas cuesta margen

- **Costos a mano y desactualizados**: pedidos, inventario y recetas se llevan en cuadernos u hojas dispersas; cuando sube un insumo clave (como la carne de res de 48 a 56 Bs/kg, +16,67 %), el costo del plato real se recalcula tarde o nunca.
- **Quiebres de stock en hora pico**: sin descuento de inventario por receta al confirmar cada pedido, el local descubre que le quedan 440 g de carne o 500 g de naranja cuando ya hay mesas esperando.
- **Mermas ocultas**: recortes, fruta dañada, huevos quebrados o recambio de aceite no se cruzan con el consumo teórico diario y erosionan el margen bruto sin dejar rastro.
- **El reto local ("Silpanchería El Valle")**: conectar en tiempo real el menú oficial (5 productos, 13 insumos, 2 áreas) desde la toma del pedido hasta el recálculo de márgenes y las decisiones de compra.

> **Nota del orador (~25 s):** "En muchas silpancherías de Cochabamba los pedidos se anotan a mano y los costos viven en hojas sueltas. Si hoy la carne sube de 48 a 56 bolivianos el kilo, cada Silpancho Clásico pierde 4 puntos de margen bruto al instante, pero sin un sistema el dueño recién lo nota al cerrar el mes. Mientras tanto, en hora pico se quiebra el stock y las mermas quedan ocultas. Construimos una solución de punta a punta para Silpanchería El Valle que cierra esa brecha en tiempo real."

---

### Diapositiva 2: Solución, 3 usuarios y arquitectura determinista

- **Tres pantallas, un flujo continuo**: **Mesero/Caja** (`/mesero`) toma pedidos En mesa o Para llevar (+1 envase desechable por plato); **Cocina/Barra** (`/cocina`) recibe comandas separadas por área en vivo (`Pendiente → En preparación → Listo`); **Administrador** (`/admin`) controla alertas de stock, costos, márgenes y compras.
- **Arquitectura web liviana y en tiempo real**: **Next.js 16** (App Router y Server Actions) + **Supabase** (Postgres 17, Realtime y RLS) + **Gemini API**, con soporte bilingüe **ES/EN** en interfaz y justificaciones de la IA.
- **Cálculos deterministas en Postgres (ADR 0001 y 0002)**: la función SQL `confirmar_pedido` crea pedido, líneas y comandas y descuenta gramajes en una sola transacción con bloqueo de filas (`FOR UPDATE`), evitando carreras en pedidos simultáneos.
- **Precisión exacta y seguridad por capas**: costos y márgenes se calculan con `numeric` y `round()` en Postgres (evitando el redondeo impreciso de JavaScript) y el navegador solo tiene permiso `SELECT`; toda escritura pasa por el servidor con clave secreta.

> **Nota del orador (~30 s):** "La solución resuelve el flujo completo para los tres usuarios desde cualquier celular o PC: el mesero registra pedidos, Cocina y Barra reciben solo las comandas de su área vía Supabase Realtime, y el administrador ve el impacto inmediato en stock y márgenes. Toda la aritmética crítica —descuento de inventario y recálculo de costos— corre de forma determinista en Postgres dentro de una transacción con bloqueo de filas: así evitamos carreras en hora pico y errores de redondeo de JavaScript. Además incluimos cambio de idioma ES/EN."

---

### Diapositiva 3: IA pertinente vs regla tradicional y evidencia de pruebas

- **Qué usa IA y qué no (ADR 0004)**: inventario, alertas (`stock < stock_minimo`), costo del plato y margen bruto son **100 % deterministas sin IA** porque un error aritmético cuesta dinero; solo la **recomendación de compra** usa **Gemini** porque debe ponderar múltiples señales a la vez.
- **IA vs regla tradicional (`2 × stock mínimo − stock`)**: la regla fija siempre propone 2.560 g de carne y 3.500 g de naranja sin mirar contexto; la IA cruza consumo en hora pico, consumo teórico histórico, mermas de 7 días, tendencia de precio (+21,7 % mensual en carne), perecibilidad y fin de semana, entregando cantidad, urgencia, cuándo comprar y justificación con cifras.
- **Verificación automatizada del caso oficial (`bun run caso-practico`)**: dispara los 3 pedidos **en paralelo** contra Supabase y valida totales (`208 / 216 / 80 Bs`), alertas (`440 g` carne, `500 g` naranja), envases (`92 unid`), costos (`12,52 / 17,00 / 10,43 Bs`), márgenes (`55,3 / 51,4 / 52,6 %`) y comandas (`3 Cocina / 3 Barra`).
- **Casos de prueba y evaluación de IA (`bun test` y `bun run evaluar-ia`)**: 10 pruebas unitarias validan la regla tradicional y las guardas anti-alucinación (cantidades negativas, `> 10×` mínimo, `NaN`, insumos inexistentes `INS-99` y redondeo de unidades enteras); además, 5 escenarios fijos (caso oficial ES/EN, huevo entero, tomate perecible con alta merma y carne a la baja) dieron **7/7 (100 %)** recomendaciones válidas con **~1,3 s** de latencia (`docs/evaluacion-ia.md`).

> **Nota del orador (~35 s):** "No pusimos IA donde sobra: descontar recetas y calcular márgenes son reglas exactas en Postgres. Aplicamos Gemini únicamente a compras inteligentes, comparándola lado a lado contra la regla tradicional de reponer hasta el doble del stock mínimo. Mientras la regla fija ignora que la carne subió 21,7 % en el mes o que la naranja es perecible y tuvo 400 g de merma, la IA pondera todas esas variables y justifica su propuesta con datos reales. Todo está respaldado por pruebas automatizadas: el caso práctico oficial en paralelo, 10 tests unitarios de regla y guardas, y una batería de 5 escenarios de evaluación."

---

### Diapositiva 4: Uso responsable de datos e IA

- **Datos 100 % sintéticos y trazables**: se utiliza exclusivamente el **Paquete de Datos oficial** del reto (5 productos, 13 insumos, 8 proveedores en `docs/reto/`), sin datos personales reales, con aviso visible en la aplicación y Declaración de uso de IA (`docs/DECLARACION_IA.md`).
- **La IA decide, el código calcula y valida (ADR 0004)**: el servidor precalcula todas las métricas y llama a Gemini (`temperature: 0.2`) con esquema JSON estricto, validado luego con **zod** y 4 guardas deterministas (`insumo_id` real, cantidad `≥ 0`, `≤ 10×` stock mínimo y cobertura del mínimo).
- **Respaldo automático sin IA (*fallback*)**: si Gemini falla, tarda más de **12 s** (se intenta un segundo modelo) o produce una salida descartada por las guardas, la pantalla avisa el fallo y muestra la **regla tradicional** para que el restaurante siga operando sin interrupciones.
- **Supervisión humana obligatoria (*human-in-the-loop*)**: ninguna compra se ejecuta sola; cada recomendación queda en estado `pendiente` hasta que el administrador revisa la comparación y pulsa **Aprobar** o **Rechazar**.

> **Nota del orador (~25 s):** "Nuestro uso de IA parte de una regla estricta: la IA recomienda, el código calcula y valida. Trabajamos solo con los datos sintéticos oficiales sin información personal. El modelo nunca inventa cifras: recibe métricas precalculadas, responde en JSON estricto validado con zod y pasa cuatro guardas anti-alucinación. Si la API falla o excede 12 segundos, se intenta un segundo modelo y, si también falla, el sistema degrada limpiamente a la regla tradicional. Y lo más importante: ninguna compra se ejecuta sin aprobación explícita del administrador."

---

### Diapositiva 5: Impacto estimado, costos y viabilidad

- **Impacto con supuestos explícitos** *(estimaciones S1–S8 de `docs/IMPACTO_Y_VIABILIDAD.md`, ajustables a cada local)*: ahorro de **≈ 2,5 h/semana** en recálculo de costos y cuadre manual y **≈ 2 quiebres evitados/semana** en hora pico.
- **Protección de margen sobre datos oficiales**: con el alza real de la carne (`+1,12 Bs` por Silpancho Clásico) y un supuesto conservador de 40 platos/día por 30 días, detectar la caída el mismo día evita perder visibilidad sobre **hasta ≈ 1.344 Bs/mes** de margen bruto solo en un plato.
- **Costos transparentes y tokens bajo control**: **USD 0/mes** en plan gratuito para el MVP (Supabase Free + Vercel Hobby + Gemini free tier); en planes pagos de referencia, **~USD 45,24/mes** (~USD 45 de infraestructura + **~USD 0,24/mes** en tokens para 20 recomendaciones/día a ~2.500 tokens/llamada, porque la IA solo corre a demanda humana, no por pedido).
- **Sostenibilidad y escalabilidad**: sin ERP ni hardware nuevo; menú y recetas son **datos** editables en Postgres; pasar a producción y varias sucursales solo requiere activar **Supabase Auth + RLS por rol** y añadir `sucursal_id`.

> **Nota del orador (~25 s):** "Para medir el impacto separamos datos oficiales de supuestos explícitos. En el caso oficial, el alza de la carne encarece el Silpancho Clásico en 1,12 bolivianos; bajo el supuesto de 40 platos diarios, eso expone hasta 1.344 bolivianos al mes de margen bruto que hoy se ven en el mismo minuto. Además ahorra unas 2,5 horas semanales y evita unos dos quiebres en hora pico (supuestos explícitos). Operar el MVP cuesta cero dólares en tiers gratuitos, y en producción pagada ronda 45 dólares al mes donde los tokens de IA cuestan apenas 24 centavos porque solo se invocan cuando el administrador lo pide."

---

## Parte 2 — Guion cronometrado de 3:00 para el demo en vivo

### Preparación previa (antes de iniciar el cronómetro `0:00`)

1. Abrir 3 pestañas ordenadas en el navegador: **Pestaña 1** `/admin`, **Pestaña 2** `/mesero`, **Pestaña 3** `/cocina` (con zoom legible al 110–125 % para el proyector).
2. En `/admin`, pulsar **↺ Reiniciar demo** y verificar: Ventas `Bs 0.00`, `Sin alertas`, Carne `2500 g` a `Bs 48.00/kg`, Naranja `3500 g`, márgenes base `59.3 % / 56.0 % / 56.6 %`.
3. Verificar que en el bloque **Actualizar precio de proveedor** ya aparezca preseleccionado `INS-01 · Carne de res` y el valor `56`.
4. Tener el **video de respaldo** pre-cargado en una pestaña o reproductor local por si cae el Wi-Fi del evento.

### Cronograma segundo a segundo (`0:00` – `3:00`)

| Tiempo | Etapa del caso práctico | Acción exacta en pantalla | Guion del orador (en voz alta) | Qué verifica el jurado |
|---|---|---|---|---|
| **0:00–0:20** *(20 s)* | **Apertura y contexto** | En `/admin`, mostrar brevemente el inventario inicial, los costos base y el aviso de datos sintéticos oficiales. | "Buenas tardes. Presentamos **Silpanchería El Valle**, gestión operativa en tiempo real para Cochabamba con datos sintéticos oficiales. Partimos del stock inicial del reto: 2.500 g de carne a 48 Bs/kg, 3.500 g de naranja y márgenes base de 59,3 %, 56,0 % y 56,6 %." | Estado limpio oficial antes del caso práctico. |
| **0:20–0:45** *(25 s)* | **1. Alza de carne (`48 → 56 Bs/kg`) y caída de márgenes** | En `/admin` → **Actualizar precio de proveedor** (`INS-01` ya en `56`) → pulsar **Guardar precio**. Señalar la tabla **Costos y márgenes** en rojo. | "Paso uno del caso práctico: el proveedor Frigorífico del Valle sube la carne de 48 a 56 Bs/kg. Guardamos el precio vigente y Postgres recalcula al instante costos y márgenes con precisión `numeric`: Silpancho Clásico sube a **12,52 Bs** y baja a **55,3 %**; Especial sube a **17,00 Bs** y **51,4 %**; Trancapecho sube a **10,43 Bs** y **52,6 %**." | `PROD-01`: 12,52 Bs / **55,3 %** (▼ 4,0 pts)<br>`PROD-02`: 17,00 Bs / **51,4 %** (▼ 4,6 pts)<br>`PROD-03`: 10,43 Bs / **52,6 %** (▼ 4,0 pts) |
| **0:45–1:30** *(45 s)* | **2. Tres pedidos en hora pico (`#101`, `#102`, `#103`)** | Cambiar a `/mesero`:<br>• **#101**: `Mesa` `3` → `6×` Silpancho Clásico + `4×` Jugo de Naranja → **Confirmar pedido** (`Bs 208.00`).<br>• **#102**: `Para llevar` → `4×` Silpancho Clásico + `4×` Trancapecho + `2×` Soda (señalar `+ 8 envases desechables`) → **Confirmar pedido** (`Bs 216.00`).<br>• **#103**: `Mesa` `1` → `2×` Trancapecho + `2×` Jugo de Naranja + `2×` Soda → **Confirmar pedido** (`Bs 80.00`). | "Paso dos: llega la hora pico. Desde Mesero/Caja registramos el **Pedido #101** en Mesa 3: 6 Silpanchos Clásicos y 4 Jugos de Naranja, 208 Bs. Luego el **Pedido #102** Para llevar: 4 Silpanchos, 4 Trancapechos y 2 Sodas; vean que el sistema suma automáticamente **8 envases desechables** solo para los platos, total 216 Bs. Finalmente, **Pedido #103** en Mesa 1: 2 Trancapechos, 2 Jugos y 2 Sodas, 80 Bs. Cada confirmación descuenta gramajes en una transacción SQL con bloqueo de filas." | Totales `Bs 208 / 216 / 80`.<br>Alertas desde `#101` (naranja) y `#102` (carne). |
| **1:30–1:55** *(25 s)* | **3. Enrutamiento a Cocina y Barra en tiempo real** | Cambiar a `/cocina`:<br>• Mostrar las 3 comandas en **🍳 Cocina** (solo platos). Pulsar **Empezar preparación** en `#102` y **Empezar preparación → Marcar listo** en `#103`.<br>• Cambiar a la pestaña **🥤 Barra** y mostrar las 3 comandas de bebidas. Avanzar `#103` a **Listo**. | "En Cocina/Barra las comandas aparecieron solas vía Supabase Realtime y ya separadas por área: en **Cocina** solo llegan los platos de #101, #102 y #103, y el cocinero avanza el estado de Pendiente a En preparación y Listo. Si cambiamos a **Barra**, vemos únicamente los jugos y sodas de esos mismos pedidos, sin ruido de cocina." | 3 comandas en **Cocina** y 3 en **Barra**, con transición `Pendiente → En preparación → Listo`. |
| **1:55–2:20** *(25 s)* | **4. Alertas de stock y verificación de márgenes** | Volver a `/admin`:<br>• Señalar tarjeta **Ventas de hoy** (`Bs 504.00 · 3 pedidos`) y el recuadro rojo **Alertas de stock**.<br>• Desplazar brevemente a la tabla **Inventario** (carne y naranja resaltadas en rojo; soda y envases OK) y confirmar la tabla **Costos y márgenes**. | "De vuelta en el panel de Administrador vemos **504 Bs** en ventas y las alertas disparadas automáticamente: **Carne de res en 440 g** bajo su mínimo de 1.500 g, y **Naranja fresca en 500 g** bajo su mínimo de 2.000 g. En inventario confirmamos que Soda quedó en 44 unidades y Envases en 92, ambos OK, mientras los márgenes siguen visibles en **55,3 %, 51,4 % y 52,6 %**." | Ventas `Bs 504.00` (3 pedidos).<br>Alertas: Carne **440 g** (< 1.500 g), Naranja **500 g** (< 2.000 g).<br>Soda `44 unid`, Envases `92 unid`. |
| **2:20–2:50** *(30 s)* | **5. Recomendación IA vs regla tradicional → Aprobar** | En `/admin` → pulsar **Generar recomendación**.<br>• *Mientras muestra "Analizando…" (3–5 s)*: explicar que el servidor envía números precalculados a Gemini y valida la salida con zod.<br>• Comparar en pantalla **Regla tradicional** (`2.560 g` carne / `3.500 g` naranja) vs **Recomendación con IA** (cantidad, urgencia y justificación).<br>• Pulsar **Aprobar** en ambas tarjetas. | "Ahora pedimos la **recomendación de compra**. Mientras Gemini analiza, el servidor le envía únicamente cifras precalculadas —consumo de hoy, historial, mermas y tendencia de precio— y valida su JSON con zod y cuatro guardas. Comparemos lado a lado: la **regla tradicional** fija propone 2.560 g de carne y 3.500 g de naranja sin mirar contexto; la **IA** ajusta cantidad y urgencia considerando el alza de la carne y la merma perecible de naranja, explicando sus números. Finalmente, como ninguna compra se ejecuta sola, el administrador pulsa **Aprobar**." | Comparación lado a lado (`2.560 g` y `3.500 g` vs IA + urgencia + justificación) y cambio a `✓ Aprobada`. |
| **2:50–3:00** *(10 s)* | **Cierre y bono ES/EN** | Pulsar el botón **EN** arriba a la derecha para mostrar la interfaz en inglés (bono +5) y cerrar. | "También incluimos soporte completo en inglés con un clic, incluidas las justificaciones de la IA. Reglas deterministas en Postgres, IA auditable con respaldo automático y control humano. Muchas gracias, quedamos atentos a sus preguntas." | Interfaz cambia a inglés al instante. Fin exactamente en **3:00**. |

> **Plan de respaldo en vivo**: si la API de Gemini tarda o falla en el minuto `2:20`, **no improvisar ni reiniciar**: señalar el aviso de respaldo en la propia tarjeta (*"IA no disponible: se muestra solo la regla tradicional"*) como demostración en vivo de degradación elegante, y luego mostrar la captura o el video de respaldo con la respuesta de Gemini validada. Si falla el Wi-Fi por completo, reproducir inmediatamente el video grabado del caso práctico.

---

## Parte 3 — 8 preguntas probables del jurado técnico (y respuestas cortas)

### 1. ¿Por qué los cálculos de inventario, costos y márgenes los hace Postgres y no el backend en TypeScript o la IA?
Porque el reto exige que el descuento de inventario y el recálculo de costos sean **reglas deterministas** y sin margen de error (ADR 0001). Además descubrimos un bug real de punto flotante en JavaScript: `(9.545).toFixed(2)` devuelve `9.54`, mientras el Paquete de Datos oficial exige `9.55` para el Trancapecho. Con `numeric` y `round()` en vistas SQL (`precio_vigente`, `costos_productos`), toda la aplicación comparte una única fuente de verdad exacta.

### 2. ¿Cómo evitan condiciones de carrera si dos o tres meseros confirman pedidos simultáneos en hora pico?
Toda la confirmación ocurre dentro de una única función transaccional `confirmar_pedido` en Postgres que ejecuta `SELECT 1 FROM insumos WHERE id IN (...) FOR UPDATE` antes de validar el stock disponible y descontar. Eso bloquea las filas de los insumos involucrados hasta el `COMMIT`, serializando pedidos concurrentes sin lecturas sucias ni stock negativo. Nuestro script `bun run caso-practico` lo verifica enviando los tres pedidos oficiales en paralelo con `Promise.all`.

### 3. ¿Qué pasa si la IA (Gemini) falla, se queda sin cuota, tarda demasiado o alucina una cantidad absurda?
El servidor aplica un timeout de **12 segundos** por modelo, con un modelo de respaldo, exige salida JSON con esquema (`responseSchema`), la valida con **zod** y pasa **4 guardas deterministas** (`validarItem`): el `insumo_id` debe existir en los insumos en alerta, la cantidad debe ser finita y `≥ 0`, no superar `10×` el stock mínimo y alcanzar al menos el stock mínimo tras comprar. Si Gemini falla o una salida se descarta, la tarjeta muestra el motivo del descarte y mantiene la **regla tradicional** (`2× stock mínimo`) como respaldo automático para que el local siga operando.

### 4. ¿Cómo demuestran objetivamente que la IA aporta valor frente a la regla tradicional?
La regla tradicional solo usa dos datos (`stock` y `stock_minimo`), por eso siempre pide `2.560 g` de carne y `3.500 g` de naranja aunque la carne haya subido `+21,7 %` en el mes o la naranja sea perecible con `400 g` de merma. Nuestra IA recibe el contexto precalculado completo (consumo de hoy en hora pico, consumo teórico histórico, mermas de 7 días, tendencia de precio y día de la semana) y entrega cantidad, urgencia, momento de compra y justificación con cifras. Además entregamos comparación lado a lado en `/admin`, 10 tests unitarios (`bun test`) y 5 escenarios fijos reproducibles en `bun run evaluar-ia`.

### 5. ¿Por qué descuentan el inventario al confirmar el pedido y no cuando Cocina marca la comanda como Lista?
Para reflejar el compromiso real del insumo en el segundo en que entra el pedido y disparar las alertas de stock mínimo durante la hora pico, tal como exige el caso práctico (ADR 0002). Si esperáramos a "Listo", otro mesero podría vender carne que ya se está cocinando. El trade-off conocido es que cancelar un pedido requeriría un movimiento compensatorio inverso en `movimientos_inventario`, lo cual quedó explícitamente fuera del alcance del MVP.

### 6. ¿Por qué las ventas previas (`PED-098..100`), las mermas (`MER-01..06`) y el alza `PH-04` no se descuentan del stock inicial al sembrar la base?
Porque en el Paquete de Datos oficial el stock inicial ya representa el estado vigente antes de la hora pico: si volviéramos a descontar ventas y mermas pasadas, la carne no cerraría en los `440 g` oficiales (ADR 0003). Por eso se cargan como tablas históricas de solo lectura que alimentan a la IA, y `PH-04` (`56 Bs/kg`) se omite del seed para registrarlo en vivo en el paso 1. El botón **Reiniciar demo** devuelve stock, pedidos y precios exactamente a ese punto de partida.

### 7. Si no hay pantalla de login, ¿cómo garantizan seguridad en Supabase?
En el MVP omitimos el login para agilizar la demostración entre los tres roles, pero la arquitectura ya separa permisos: el navegador solo usa la clave publicable bajo **Row Level Security (RLS)** restringido exclusivamente a `SELECT`. Todas las funciones de escritura (`confirmar_pedido`, `actualizar_precio`, `avanzar_comanda`, `reiniciar_demo`) tienen `REVOKE EXECUTE` para `anon` y `authenticated` y solo se invocan desde Server Actions en Next.js con la clave `service_role`. En producción el siguiente paso es habilitar **Supabase Auth + políticas RLS por rol**.

### 8. ¿Es viable económicamente para una silpanchería real de Cochabamba y cómo escala a más platos o sucursales?
Sí: en el MVP opera a **USD 0/mes** dentro de tiers gratuitos, y en planes pagos de referencia cuesta **~USD 45,24/mes** (infraestructura ~USD 45 + apenas **~USD 0,24/mes** en tokens para 20 recomendaciones/día), porque la IA no se ejecuta en cada pedido sino únicamente cuando el administrador pulsa el botón. Además, menú y recetas son **datos en tablas** —no código—, así que agregar platos no requiere programar, y crecer a varias sucursales solo implica añadir `sucursal_id` con RLS por local.
