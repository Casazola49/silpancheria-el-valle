# El inventario se descuenta al confirmar el pedido, no cuando la comanda está Lista

El caso práctico pide que, apenas entran los pedidos, el sistema descuente gramajes y dispare las alertas de stock mínimo. Descontar al confirmar hace que las alertas aparezcan en ese momento y deja la lógica en un solo lugar. El costo es que cancelar un pedido requeriría devolver stock; cancelar pedidos queda fuera del alcance del MVP.
