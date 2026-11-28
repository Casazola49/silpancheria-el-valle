-- Silpanchería El Valle — esquema inicial
-- Reglas deterministas (descuento de inventario, costos) viven aquí. Ver docs/adr/0001.

create type area as enum ('Cocina', 'Barra');
create type modalidad as enum ('Mesa', 'Para llevar');
create type estado_comanda as enum ('Pendiente', 'En preparación', 'Listo');
create type estado_recomendacion as enum ('pendiente', 'aprobada', 'rechazada');

-- ---------------------------------------------------------------- catálogo
create table proveedores (
  id text primary key,
  nombre text not null
);

create table insumos (
  id text primary key,
  nombre text not null,
  unidad text not null check (unidad in ('g', 'ml', 'unid')),
  proveedor_id text not null references proveedores (id),
  costo_unitario_inicial numeric(12, 4) not null,
  stock numeric(12, 2) not null,
  stock_inicial numeric(12, 2) not null,
  stock_minimo numeric(12, 2) not null
);

create table productos (
  id text primary key,
  nombre text not null,
  categoria text not null,
  area area not null,
  precio_venta numeric(10, 2) not null,
  costo_base numeric(10, 2) not null
);

create table recetas (
  producto_id text not null references productos (id),
  insumo_id text not null references insumos (id),
  cantidad numeric(10, 2) not null check (cantidad > 0),
  primary key (producto_id, insumo_id)
);

-- ---------------------------------------------------------------- historial (solo lectura en la demo, alimenta la IA)
create table precios_historicos (
  id serial primary key,
  codigo text,
  insumo_id text not null references insumos (id),
  proveedor_id text not null references proveedores (id),
  fecha timestamptz not null,
  precio_unitario numeric(12, 4) not null check (precio_unitario > 0),
  observacion text,
  es_seed boolean not null default false
);

create table ventas_historicas (
  id serial primary key,
  pedido_codigo text not null,
  fecha timestamptz not null,
  modalidad text not null,
  producto_id text not null references productos (id),
  cantidad int not null,
  precio_unitario numeric(10, 2) not null,
  subtotal numeric(10, 2) not null
);

create table mermas (
  codigo text primary key,
  fecha date not null,
  insumo_id text not null references insumos (id),
  cantidad numeric(12, 2) not null,
  motivo text not null
);

-- ---------------------------------------------------------------- operación en vivo
create sequence pedido_numero_seq start 101;

create table pedidos (
  id serial primary key,
  numero int not null unique default nextval('pedido_numero_seq'),
  modalidad modalidad not null,
  mesa int check (mesa is null or mesa > 0),
  total numeric(10, 2) not null default 0,
  creado_en timestamptz not null default now(),
  check ((modalidad = 'Mesa' and mesa is not null) or (modalidad = 'Para llevar' and mesa is null))
);

create table pedido_lineas (
  id serial primary key,
  pedido_id int not null references pedidos (id) on delete cascade,
  producto_id text not null references productos (id),
  cantidad int not null check (cantidad > 0),
  precio_unitario numeric(10, 2) not null,
  subtotal numeric(10, 2) not null
);

create table comandas (
  id serial primary key,
  pedido_id int not null references pedidos (id) on delete cascade,
  area area not null,
  estado estado_comanda not null default 'Pendiente',
  actualizado_en timestamptz not null default now(),
  unique (pedido_id, area)
);

create table movimientos_inventario (
  id serial primary key,
  insumo_id text not null references insumos (id),
  pedido_id int references pedidos (id) on delete cascade,
  cantidad numeric(12, 2) not null, -- negativo = salida
  motivo text not null,
  creado_en timestamptz not null default now()
);

create table recomendaciones (
  id serial primary key,
  creado_en timestamptz not null default now(),
  insumo_id text not null references insumos (id),
  cantidad_regla numeric(12, 2) not null,
  cantidad_ia numeric(12, 2),
  justificacion_ia text,
  urgencia text,
  modelo text,
  error_ia text,
  estado estado_recomendacion not null default 'pendiente',
  revisado_en timestamptz
);

-- ---------------------------------------------------------------- vistas
-- Precio vigente = último registro del historial; si no hay, el costo inicial del proveedor.
create view precio_vigente as
select
  i.id as insumo_id,
  coalesce(
    (select ph.precio_unitario from precios_historicos ph
      where ph.insumo_id = i.id order by ph.fecha desc, ph.id desc limit 1),
    i.costo_unitario_inicial
  ) as precio_unitario
from insumos i;

create view costos_productos as
select
  p.id as producto_id,
  p.nombre,
  p.area,
  p.precio_venta,
  p.costo_base,
  round(sum(r.cantidad * pv.precio_unitario), 2) as costo_actual,
  round((p.precio_venta - p.costo_base) / p.precio_venta * 100, 1) as margen_base,
  round((p.precio_venta - sum(r.cantidad * pv.precio_unitario)) / p.precio_venta * 100, 1) as margen_actual
from productos p
join recetas r on r.producto_id = p.id
join precio_vigente pv on pv.insumo_id = r.insumo_id
group by p.id;

create view estado_inventario as
select
  i.id as insumo_id,
  i.nombre,
  i.unidad,
  i.stock,
  i.stock_minimo,
  i.stock < i.stock_minimo as en_alerta,
  pv.precio_unitario as precio_vigente,
  i.proveedor_id
from insumos i
join precio_vigente pv on pv.insumo_id = i.id;

-- ---------------------------------------------------------------- funciones (reglas deterministas)

-- Confirma un pedido en UNA transacción: inserta pedido, líneas y comandas,
-- descuenta gramajes (+1 envase INS-13 por plato si es Para llevar) y devuelve alertas.
-- p_lineas: [{"producto_id": "PROD-01", "cantidad": 6}, ...]
create function confirmar_pedido(p_modalidad modalidad, p_mesa int, p_lineas jsonb)
returns jsonb
language plpgsql
as $$
declare
  v_pedido pedidos;
  v_falta record;
  v_alertas jsonb;
begin
  if p_lineas is null or jsonb_array_length(p_lineas) = 0 then
    raise exception 'El pedido no tiene productos';
  end if;

  create temp table _lineas on commit drop as
  select (l->>'producto_id')::text as producto_id, sum((l->>'cantidad')::int) as cantidad
  from jsonb_array_elements(p_lineas) l
  group by 1;

  if exists (select 1 from _lineas where cantidad <= 0) then
    raise exception 'Cantidad inválida';
  end if;

  -- Consumo total por insumo (recetas + envases)
  create temp table _consumo on commit drop as
  select r.insumo_id, sum(r.cantidad * l.cantidad) as cantidad
  from _lineas l join recetas r on r.producto_id = l.producto_id
  group by r.insumo_id;

  if p_modalidad = 'Para llevar' then
    insert into _consumo (insumo_id, cantidad)
    select 'INS-13', sum(l.cantidad)
    from _lineas l join productos p on p.id = l.producto_id
    where p.area = 'Cocina'
    having sum(l.cantidad) > 0;
  end if;

  -- Bloquea las filas de insumos involucrados: pedidos simultáneos esperan su turno.
  perform 1 from insumos where id in (select insumo_id from _consumo) for update;

  select i.nombre, i.stock, c.cantidad into v_falta
  from _consumo c join insumos i on i.id = c.insumo_id
  where i.stock < c.cantidad limit 1;
  if found then
    raise exception 'Stock insuficiente de % (hay %, se necesitan %)', v_falta.nombre, v_falta.stock, v_falta.cantidad;
  end if;

  insert into pedidos (modalidad, mesa) values (p_modalidad, case when p_modalidad = 'Mesa' then p_mesa end)
  returning * into v_pedido;

  insert into pedido_lineas (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
  select v_pedido.id, p.id, l.cantidad, p.precio_venta, p.precio_venta * l.cantidad
  from _lineas l join productos p on p.id = l.producto_id;

  update pedidos set total = (select sum(subtotal) from pedido_lineas where pedido_id = v_pedido.id)
  where id = v_pedido.id returning * into v_pedido;

  insert into comandas (pedido_id, area)
  select distinct v_pedido.id, p.area from _lineas l join productos p on p.id = l.producto_id;

  update insumos i set stock = i.stock - c.cantidad from _consumo c where c.insumo_id = i.id;

  insert into movimientos_inventario (insumo_id, pedido_id, cantidad, motivo)
  select c.insumo_id, v_pedido.id, -c.cantidad, 'Venta pedido #' || v_pedido.numero from _consumo c;

  select coalesce(jsonb_agg(jsonb_build_object(
    'insumo_id', i.id, 'nombre', i.nombre, 'stock', i.stock, 'stock_minimo', i.stock_minimo, 'unidad', i.unidad)), '[]')
  into v_alertas
  from insumos i where i.id in (select insumo_id from _consumo) and i.stock < i.stock_minimo;

  return jsonb_build_object('pedido_id', v_pedido.id, 'numero', v_pedido.numero, 'total', v_pedido.total, 'alertas', v_alertas);
end;
$$;

create function actualizar_precio(p_insumo_id text, p_precio_unitario numeric, p_observacion text default null)
returns void
language sql
as $$
  insert into precios_historicos (insumo_id, proveedor_id, fecha, precio_unitario, observacion)
  select id, proveedor_id, now(), p_precio_unitario, p_observacion from insumos where id = p_insumo_id;
$$;

create function avanzar_comanda(p_comanda_id int)
returns estado_comanda
language sql
as $$
  update comandas set
    estado = case estado when 'Pendiente' then 'En preparación'::estado_comanda else 'Listo'::estado_comanda end,
    actualizado_en = now()
  where id = p_comanda_id
  returning estado;
$$;

-- Devuelve la base al estado del paquete de datos oficial (para ensayar el caso práctico).
create function reiniciar_demo()
returns void
language plpgsql
as $$
begin
  delete from recomendaciones where true;
  delete from movimientos_inventario where true;
  delete from pedidos where true;
  delete from precios_historicos where not es_seed;
  update insumos set stock = stock_inicial where true;
  perform setval('pedido_numero_seq', 101, false);
end;
$$;

-- ---------------------------------------------------------------- seguridad
-- El navegador (clave publicable) solo LEE; toda escritura pasa por el servidor con la clave secreta.
do $$
declare t text;
begin
  foreach t in array array['proveedores','insumos','productos','recetas','precios_historicos','ventas_historicas',
                           'mermas','pedidos','pedido_lineas','comandas','movimientos_inventario','recomendaciones']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "lectura publica" on %I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

revoke execute on function confirmar_pedido(modalidad, int, jsonb) from public, anon, authenticated;
revoke execute on function actualizar_precio(text, numeric, text) from public, anon, authenticated;
revoke execute on function avanzar_comanda(int) from public, anon, authenticated;
revoke execute on function reiniciar_demo() from public, anon, authenticated;
grant execute on function confirmar_pedido(modalidad, int, jsonb) to service_role;
grant execute on function actualizar_precio(text, numeric, text) to service_role;
grant execute on function avanzar_comanda(int) to service_role;
grant execute on function reiniciar_demo() to service_role;

-- Realtime para que Cocina/Barra y Admin se actualicen solos
alter publication supabase_realtime add table comandas, insumos, pedidos, precios_historicos, recomendaciones;
