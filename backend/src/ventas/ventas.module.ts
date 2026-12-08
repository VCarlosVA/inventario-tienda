import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Movimiento } from '../movimientos/movimiento.entity';
import { Venta } from './venta.entity';
import { DetalleVenta } from './detalle-venta.entity';
import { VentasController } from './ventas.controller';
import { VentasService } from './ventas.service';
@Module({ imports: [TypeOrmModule.forFeature([Venta, DetalleVenta, Movimiento]), AuthModule], controllers: [VentasController], providers: [VentasService] })
export class VentasModule {}
