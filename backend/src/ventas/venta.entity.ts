import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { numericTransformer } from '../productos/numeric.transformer';
import { Usuario } from '../usuarios/usuario.entity';
import { DetalleVenta } from './detalle-venta.entity';

@Entity('ventas')
@Index(['creadoEn'])
@Check('"total" >= 0')
export class Venta {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 30, unique: true }) numero: string;
  @Column() usuarioId: number;
  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'usuarioId' }) usuario: Usuario;
  @Column({ type: 'varchar', length: 30 }) metodoPago: string;
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }) total: number;
  @Column({ type: 'varchar', length: 255, nullable: true }) observacion?: string | null;
  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta, { cascade: false }) detalles: DetalleVenta[];
  @CreateDateColumn({ type: 'timestamptz' }) creadoEn: Date;
}
