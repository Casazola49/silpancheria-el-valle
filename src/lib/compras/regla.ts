/** Regla tradicional (sin IA): reponer hasta 2× el stock mínimo. Determinista. */
export function cantidadReglaTradicional(stock: number, stockMinimo: number): number {
  if (stock >= stockMinimo) return 0;
  return Math.max(0, 2 * stockMinimo - stock);
}
