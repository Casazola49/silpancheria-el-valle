# La IA recomienda; el código calcula y valida

La recomendación de compra usa Gemini (tier gratuito de Google AI Studio) con salida JSON estructurada. El modelo recibe números ya calculados por el sistema (stock, consumo promedio, mermas, tendencia de precios) y solo propone cantidades con una justificación. El servidor valida esa salida con un esquema (cantidades no negativas y dentro de un rango razonable) y, si la IA falla o responde algo inválido, muestra la regla tradicional con un aviso. Ninguna compra se ejecuta sin que el administrador la apruebe.
