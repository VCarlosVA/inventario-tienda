import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { numericTransformer } from '../productos/numeric.transformer';
import { Producto } from '../productos/producto.entity';
import { Venta } from './venta.entity';

@Entity('detalles_venta')
@Check('"cantidad" > 0')
@Check('"precioUnitario" >= 0 AND "subtotal" >= 0')
export class DetalleVenta {
  @PrimaryGeneratedColumn() id: number;
  @Column() ventaId: number;
  @ManyToOne(() => Venta, (venta) => venta.detalles, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ventaId' }) venta: Venta;
  @Column() productoId: number;
  @ManyToOne(() => Producto, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productoId' }) producto: Producto;
  @Column({ length: 120 }) nombreProducto: string;
  @Column({ length: 40 }) codigoProducto: string;
  @Column({ type: 'int' }) cantidad: number;
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }) precioUnitario: number;
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }) subtotal: number;
}
