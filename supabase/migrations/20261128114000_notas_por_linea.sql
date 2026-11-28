-- Nota libre por línea de pedido ("sin ensalada", "Coca Cola Zero"...).
-- Es informativa para Cocina/Barra: NO modifica el descuento de inventario (la receta es la regla).
alter table pedido_lineas add column nota text check (nota is null or length(nota) <= 200);

create or replace function confirmar_pedido(p_modalidad modalidad, p_mesa int, p_lineas jsonb)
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
  select (l->>'producto_id')::text as producto_id,
         nullif(btrim(l->>'nota'), '') as nota,
         sum((l->>'cantidad')::int) as cantidad
  from jsonb_array_elements(p_lineas) l
  group by 1, 2;

  if exists (select 1 from _lineas where cantidad <= 0) then
    raise exception 'Cantidad inválida';
  end if;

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

  perform 1 from insumos where id in (select insumo_id from _consumo) for update;

  select i.nombre, i.stock, c.cantidad into v_falta
  from _consumo c join insumos i on i.id = c.insumo_id
  where i.stock < c.cantidad limit 1;
  if found then
    raise exception 'Stock insuficiente de % (hay %, se necesitan %)', v_falta.nombre, v_falta.stock, v_falta.cantidad;
  end if;

  insert into pedidos (modalidad, mesa) values (p_modalidad, case when p_modalidad = 'Mesa' then p_mesa end)
  returning * into v_pedido;

  insert into pedido_lineas (pedido_id, producto_id, cantidad, precio_unitario, subtotal, nota)
  select v_pedido.id, p.id, l.cantidad, p.precio_venta, p.precio_venta * l.cantidad, l.nota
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

revoke execute on function confirmar_pedido(modalidad, int, jsonb) from public, anon, authenticated;
grant execute on function confirmar_pedido(modalidad, int, jsonb) to service_role;
