# El "stock inicial" del paquete de datos es el stock actual; ventas y mermas previas son solo historial

Si se descontaran de nuevo las ventas PED-098..100 y las mermas MER-01..06, la carne no terminaría en 440 g como exige el caso práctico. Por eso el seed carga el stock inicial tal cual y usa el historial de ventas, mermas y precios solo como insumo para la IA. Los pedidos PED-101..103 no se cargan en el seed: se registran en vivo, y un botón "Reiniciar demo" devuelve la base al estado inicial.
