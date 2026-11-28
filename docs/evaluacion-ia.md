# Evaluación de la recomendación de compra con IA

Modelo: `gemini-3.5-flash-lite` · Fecha: 2026-11-28T15:24:32.228Z · Generado por `bun run evaluar-ia`

## Métricas

- Recomendaciones que pasan las guardas (esquema + rango + llegar al mínimo): **7/7 (100%)**
- Latencia promedio por llamada: **1325 ms**
- Si una recomendación no pasa las guardas, la app muestra solo la regla tradicional (ver ADR 0004).

## Resultados por escenario

| Escenario | Insumo | Regla tradicional | IA (validada) | Urgencia | Justificación de la IA |
|---|---|---|---|---|---|
| Caso práctico oficial (carne + naranja) | INS-01 | 2560 g | 3000 g | alta · hoy | El stock actual es de 440 g, estando por debajo del mínimo de 1500 g. Con un consumo hoy de 2060 g y una tendencia al alza del precio del 21.7 por ciento, se recomienda asegurar inventario para cubrir la alta demanda del fin de semana. |
| Caso práctico oficial (carne + naranja) | INS-11 | 3500 g | 4500 g | alta · hoy | El stock actual es de 500 g frente al mínimo requerido de 2000 g. Considerando que el consumo hoy es de 3000 g y las mermas de 400 g en los últimos 7 días, es necesario reponer inmediatamente para evitar desabastecimiento en hora pico. |
| Caso práctico en inglés | INS-01 | 2560 g | 3520 g | alta · hoy | The current stock of 440 g is below the minimum of 1500 g, with a high today consumption of 2060 g. Considering the 180 g waste and a 21.7 percent price increase, purchasing 3520 g ensures safe stock levels. |
| Caso práctico en inglés | INS-11 | 3500 g | 5500 g | alta · hoy | Stock is currently at 500 g, falling short of the 2000 g minimum. Due to today's heavy consumption of 3000 g and 400 g of recent waste, purchasing 5500 g is required immediately. |
| Huevo en unidades enteras | INS-04 | 38 unid | 30 unid | alta · hoy | El stock actual de 10 unidades está muy por debajo del mínimo de 24, y considerando el alto consumo previsto de 16 unidades para hoy y las mermas de 2 unidades, es necesario comprar de inmediato. Además, la tendencia al alza del precio en un 5.9 por ciento justifica asegurar la reposición hoy mismo. |
| Tomate perecible con mucha merma | INS-07 | 1200 g | 530 g | alta · hoy | El stock actual de 800 g está por debajo del mínimo de 1000 g. Se deben reponer 530 g para cubrir el consumo pico de 680 g de hoy y las mermas de 250 g. |
| Carne con precio bajando | INS-01 | 2560 g | 3240 g | alta · hoy | El stock actual es de 440 g, el cual está muy por debajo del mínimo requerido de 1500 g. Con un consumo proyectado para hoy de 2060 g y mermas recientes de 180 g, se deben reponer 3240 g para garantizar la operación durante el fin de semana. |
