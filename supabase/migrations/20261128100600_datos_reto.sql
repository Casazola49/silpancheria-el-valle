-- Paquete de Datos oficial — Hackathon Cochabamba 2026 (docs/reto/Paquete de Datos -Hackathon Cochabamba.pdf)
-- Datos sintéticos provistos por la organización. Ver docs/adr/0003 para su semántica.

insert into proveedores (id, nombre) values
  ('PROV-01', 'Frigorífico del Valle'),
  ('PROV-02', 'Abarrotes Central'),
  ('PROV-03', 'Agrícola Quillacollo'),
  ('PROV-04', 'Avícola Tunari'),
  ('PROV-05', 'Panadería La Espiga'),
  ('PROV-06', 'Frutas del Trópico'),
  ('PROV-07', 'Embotelladora Boliviana'),
  ('PROV-08', 'EcoEmpaques SRL');

insert into insumos (id, nombre, unidad, proveedor_id, costo_unitario_inicial, stock, stock_inicial, stock_minimo) values
  ('INS-01', 'Carne de res (filete para apanar)', 'g',    'PROV-01', 0.0480, 2500, 2500, 1500),
  ('INS-02', 'Arroz blanco',                      'g',    'PROV-02', 0.0080, 5000, 5000, 2000),
  ('INS-03', 'Papa blanca',                       'g',    'PROV-03', 0.0060, 6000, 6000, 2500),
  ('INS-04', 'Huevo fresco de granja',            'unid', 'PROV-04', 0.9000,   60,   60,   24),
  ('INS-05', 'Pan molido (para apanar)',          'g',    'PROV-05', 0.0140, 2000, 2000,  800),
  ('INS-06', 'Pan marraqueta / redondo grande',   'unid', 'PROV-05', 1.2000,   30,   30,   12),
  ('INS-07', 'Tomate fresco (para sarza)',        'g',    'PROV-03', 0.0080, 2500, 2500, 1000),
  ('INS-08', 'Cebolla roja (para sarza)',         'g',    'PROV-03', 0.0070, 2000, 2000,  800),
  ('INS-09', 'Locoto fresco (para sarza)',        'g',    'PROV-03', 0.0150,  600,  600,  200),
  ('INS-10', 'Aceite vegetal de fritura',         'ml',   'PROV-02', 0.0160, 4000, 4000, 1500),
  ('INS-11', 'Naranja fresca para jugo',          'g',    'PROV-06', 0.0072, 3500, 3500, 2000),
  ('INS-12', 'Soda / Gaseosa botella 500 ml',     'unid', 'PROV-07', 4.5000,   48,   48,   20),
  ('INS-13', 'Envase desechable (solo para llevar)', 'unid', 'PROV-08', 0.8000, 100,  100,   30);

insert into productos (id, nombre, categoria, area, precio_venta, costo_base) values
  ('PROD-01', 'Silpancho Clásico Cochabambino',                'Platos',  'Cocina', 28.00, 11.40),
  ('PROD-02', 'Silpancho Especial (Doble Huevo y Extra Carne)', 'Platos',  'Cocina', 35.00, 15.40),
  ('PROD-03', 'Trancapecho (Silpancho en Pan)',                'Platos',  'Cocina', 22.00,  9.55),
  ('PROD-04', 'Jugo de Naranja Natural (400 ml)',              'Bebidas', 'Barra',  10.00,  3.60),
  ('PROD-05', 'Soda / Gaseosa Personal (500 ml)',              'Bebidas', 'Barra',   8.00,  4.50);

insert into recetas (producto_id, insumo_id, cantidad) values
  ('PROD-01', 'INS-01', 140), ('PROD-01', 'INS-02', 120), ('PROD-01', 'INS-03', 180), ('PROD-01', 'INS-04', 1),
  ('PROD-01', 'INS-05', 30),  ('PROD-01', 'INS-07', 50),  ('PROD-01', 'INS-08', 30),  ('PROD-01', 'INS-09', 10),
  ('PROD-01', 'INS-10', 35),
  ('PROD-02', 'INS-01', 200), ('PROD-02', 'INS-02', 120), ('PROD-02', 'INS-03', 180), ('PROD-02', 'INS-04', 2),
  ('PROD-02', 'INS-05', 40),  ('PROD-02', 'INS-07', 50),  ('PROD-02', 'INS-08', 30),  ('PROD-02', 'INS-09', 10),
  ('PROD-02', 'INS-10', 40),
  ('PROD-03', 'INS-06', 1),   ('PROD-03', 'INS-01', 110), ('PROD-03', 'INS-02', 60),  ('PROD-03', 'INS-03', 80),
  ('PROD-03', 'INS-04', 1),   ('PROD-03', 'INS-05', 25),  ('PROD-03', 'INS-07', 30),  ('PROD-03', 'INS-08', 20),
  ('PROD-03', 'INS-09', 5),   ('PROD-03', 'INS-10', 25),
  ('PROD-04', 'INS-11', 500),
  ('PROD-05', 'INS-12', 1);

-- PH-04 (carne a 0.0560) NO se carga: es el paso 1 del caso práctico y se registra en vivo.
insert into precios_historicos (codigo, insumo_id, proveedor_id, fecha, precio_unitario, observacion, es_seed) values
  ('PH-01', 'INS-01', 'PROV-01', '2026-11-06', 0.0460, '46.00 Bs/kg — inicio de mes', true),
  ('PH-02', 'INS-01', 'PROV-01', '2026-11-13', 0.0480, '48.00 Bs/kg — ajuste quincenal', true),
  ('PH-03', 'INS-01', 'PROV-01', '2026-11-20', 0.0480, '48.00 Bs/kg — estable', true),
  ('PH-05', 'INS-03', 'PROV-03', '2026-11-10', 0.0055, '5.50 Bs/kg', true),
  ('PH-06', 'INS-03', 'PROV-03', '2026-11-20', 0.0060, '6.00 Bs/kg', true),
  ('PH-07', 'INS-04', 'PROV-04', '2026-11-12', 0.8500, '0.85 Bs/unid', true),
  ('PH-08', 'INS-04', 'PROV-04', '2026-11-22', 0.9000, '0.90 Bs/unid', true),
  ('PH-09', 'INS-10', 'PROV-02', '2026-11-15', 0.0160, '16.00 Bs/L', true),
  ('PH-10', 'INS-11', 'PROV-06', '2026-11-15', 0.0072, '7.20 Bs/kg', true);

-- Ventas previas (historial). PED-101..103 se registran en vivo.
insert into ventas_historicas (pedido_codigo, fecha, modalidad, producto_id, cantidad, precio_unitario, subtotal) values
  ('PED-098', '2026-11-27 13:10-04', 'Mesa 2',      'PROD-01', 2, 28.00, 56.00),
  ('PED-098', '2026-11-27 13:10-04', 'Mesa 2',      'PROD-04', 2, 10.00, 20.00),
  ('PED-099', '2026-11-27 13:25-04', 'Para llevar', 'PROD-02', 2, 35.00, 70.00),
  ('PED-100', '2026-11-27 13:40-04', 'Mesa 4',      'PROD-03', 3, 22.00, 66.00);

insert into mermas (codigo, fecha, insumo_id, cantidad, motivo) values
  ('MER-01', '2026-11-22', 'INS-07', 250, 'Tomate sobre-maduro descartado en limpieza'),
  ('MER-02', '2026-11-23', 'INS-08', 180, 'Descarte de capas externas dañadas'),
  ('MER-03', '2026-11-24', 'INS-10', 350, 'Recambio de aceite quemado en freidora'),
  ('MER-04', '2026-11-25', 'INS-04', 2,   'Huevos quebrados durante recepción'),
  ('MER-05', '2026-11-26', 'INS-11', 400, 'Naranjas con daño en cáscara'),
  ('MER-06', '2026-11-27', 'INS-01', 180, 'Recorte de nervios y grasa no aprovechable');
