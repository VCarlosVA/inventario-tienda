import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import PDFDocument = require('pdfkit');
import type { UsuarioAutenticado } from '../auth/jwt-auth.guard';
import { Movimiento } from '../movimientos/movimiento.entity';
import { MotivoMovimiento, TipoMovimiento } from '../movimientos/tipo-movimiento.enum';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { Venta } from './venta.entity';
import { DetalleVenta } from './detalle-venta.entity';

interface ProductoBloqueado { id: number; codigo: string; nombre: string; stock: number; precioVenta: string | number; stockMinimo: number; unidad: string; }

@Injectable()
export class VentasService {
  constructor(@InjectRepository(Venta) private readonly ventas: Repository<Venta>, private readonly dataSource: DataSource) {}

  async crear(dto: CrearVentaDto, usuario: UsuarioAutenticado) {
    const cantidades = new Map<number, number>();
    for (const item of dto.items) cantidades.set(item.productoId, (cantidades.get(item.productoId) ?? 0) + item.cantidad);
    if (cantidades.size !== dto.items.length) throw new BadRequestException('No repitas productos; modifica la cantidad en una sola línea.');

    return this.dataSource.transaction(async (manager) => {
      const ids = [...cantidades.keys()].sort((a, b) => a - b);
      const filas: ProductoBloqueado[] = await manager.query(
        `SELECT id, codigo, nombre, stock, "precioVenta", "stockMinimo", unidad FROM productos WHERE id = ANY($1::int[]) AND "eliminadoEn" IS NULL ORDER BY id FOR UPDATE`, [ids],
      );
      if (filas.length !== ids.length) throw new NotFoundException('Uno o más productos no existen o fueron eliminados.');
      const porId = new Map(filas.map((p) => [p.id, p]));
      for (const [id, cantidad] of cantidades) {
        const p = porId.get(id)!;
        if (Number(p.stock) < cantidad) throw new ConflictException(`Stock insuficiente para ${p.nombre}. Disponible: ${p.stock}; solicitado: ${cantidad}.`);
      }

      const total = [...cantidades].reduce((suma, [id, cantidad]) => suma + Number(porId.get(id)!.precioVenta) * cantidad, 0);
      if (total > 9999999999.99) throw new BadRequestException('El total de la venta supera el máximo permitido.');
      const venta = await manager.save(Venta, manager.create(Venta, { numero: `TMP-${randomUUID().slice(0, 8)}`, usuarioId: usuario.id, metodoPago: dto.metodoPago, total: Number(total.toFixed(2)), observacion: dto.observacion?.trim() || null }));
      venta.numero = `V-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(venta.id).padStart(6, '0')}`;
      await manager.update(Venta, venta.id, { numero: venta.numero });
      const detalles: DetalleVenta[] = [];
      for (const [productoId, cantidad] of cantidades) {
        const p = porId.get(productoId)!;
        const anterior = Number(p.stock);
        const resultante = anterior - cantidad;
        const precio = Number(p.precioVenta);
        const detalle = manager.create(DetalleVenta, { ventaId: venta.id, productoId, nombreProducto: p.nombre, codigoProducto: p.codigo, cantidad, precioUnitario: precio, subtotal: Number((precio * cantidad).toFixed(2)) });
        detalles.push(await manager.save(DetalleVenta, detalle));
        await manager.query(`UPDATE productos SET stock = $1, "actualizadoEn" = NOW() WHERE id = $2`, [resultante, productoId]);
        await manager.save(Movimiento, manager.create(Movimiento, { productoId, usuarioId: usuario.id, tipo: TipoMovimiento.SALIDA, motivo: MotivoMovimiento.VENTA, cantidad, stockAnterior: anterior, stockResultante: resultante, precioUnitario: precio, observacion: `Venta ${venta.numero}` }));
      }
      return { ...venta, detalles, alertasStockBajo: filas.filter((p) => Number(p.stock) - cantidades.get(p.id)! <= Number(p.stockMinimo)).map((p) => ({ productoId: p.id, nombre: p.nombre, stockResultante: Number(p.stock) - cantidades.get(p.id)!, stockMinimo: Number(p.stockMinimo) })) };
    });
  }

  async listar(limite = 30) {
    const ventas = await this.ventas.find({
      take: Math.min(Math.max(limite, 1), 100),
      order: { creadoEn: 'DESC' },
      relations: { detalles: true },
      select: {
        id: true,
        numero: true,
        metodoPago: true,
        total: true,
        observacion: true,
        creadoEn: true,
        detalles: { id: true, nombreProducto: true, codigoProducto: true, cantidad: true, precioUnitario: true, subtotal: true },
      },
    });
    return ventas;
  }

  async obtener(id: number) {
    const venta = await this.ventas.findOne({
      where: { id },
      relations: { usuario: true, detalles: true },
      select: {
        id: true,
        numero: true,
        metodoPago: true,
        total: true,
        observacion: true,
        creadoEn: true,
        usuario: { nombre: true },
        detalles: { id: true, nombreProducto: true, codigoProducto: true, cantidad: true, precioUnitario: true, subtotal: true },
      },
    });
    if (!venta) throw new NotFoundException('Venta no encontrada');
    return {
      id: venta.id,
      numero: venta.numero,
      metodoPago: venta.metodoPago,
      total: venta.total,
      observacion: venta.observacion,
      creadoEn: venta.creadoEn,
      usuario: { nombre: venta.usuario?.nombre ?? 'Usuario' },
      detalles: venta.detalles,
    };
  }

  async comprobante(id: number) {
    const venta = await this.obtener(id);
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: { Title: `Comprobante ${venta.numero}`, Author: 'CV-INFORMATICA' },
    });
    const partes: Buffer[] = [];
    const buffer = await new Promise<Buffer>((resolve, reject) => {
      doc.on('data', (parte: Buffer) => partes.push(parte));
      doc.on('end', () => resolve(Buffer.concat(partes)));
      doc.on('error', reject);

      const dibujarEncabezadoTabla = () => {
        const y = doc.y;
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#142b4d')
          .text('PRODUCTO', 48, y, { width: 225 })
          .text('CANT.', 285, y, { width: 55, align: 'right' })
          .text('P. UNIT.', 355, y, { width: 65, align: 'right' })
          .text('SUBTOTAL', 430, y, { width: 80, align: 'right' });
        doc.moveDown(0.9);
        doc.moveTo(48, doc.y).lineTo(547, doc.y).stroke('#cbd5e1');
        doc.moveDown(0.6);
      };

      doc.fillColor('#142b4d').font('Helvetica-Bold').fontSize(23).text('CV-INFORMATICA');
      doc.moveDown(0.2).font('Helvetica-Bold').fontSize(15).text('COMPROBANTE DE VENTA');
      doc.moveDown(0.35).font('Helvetica').fontSize(9).fillColor('#64748b')
        .text('Documento interno de la tienda. No válido como factura fiscal del SIN.');
      doc.moveDown(1).fillColor('#111827').fontSize(10)
        .text(`N.º de operación: ${venta.numero}`)
        .text(`Fecha: ${new Date(venta.creadoEn).toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}`)
        .text(`Atendido por: ${venta.usuario.nombre}`)
        .text(`Método de pago: ${venta.metodoPago.toUpperCase()}`);
      if (venta.observacion) doc.text(`Observación: ${venta.observacion}`, { width: 499 });
      doc.moveDown(0.8).moveTo(48, doc.y).lineTo(547, doc.y).stroke('#cbd5e1');
      doc.moveDown(0.8);
      dibujarEncabezadoTabla();

      for (const detalle of venta.detalles) {
        const alto = Math.max(18, doc.heightOfString(`${detalle.nombreProducto} (${detalle.codigoProducto})`, { width: 225 }));
        if (doc.y + alto + 55 > doc.page.height - doc.page.margins.bottom) {
          doc.addPage();
          doc.font('Helvetica-Bold').fontSize(11).fillColor('#142b4d').text(`CV-INFORMATICA · ${venta.numero}`);
          doc.moveDown(0.8);
          dibujarEncabezadoTabla();
        }
        const y = doc.y;
        doc.font('Helvetica').fontSize(9).fillColor('#1f2937')
          .text(`${detalle.nombreProducto} (${detalle.codigoProducto})`, 48, y, { width: 225 })
          .text(String(detalle.cantidad), 285, y, { width: 55, align: 'right' })
          .text(`Bs ${Number(detalle.precioUnitario).toFixed(2)}`, 355, y, { width: 65, align: 'right' })
          .text(`Bs ${Number(detalle.subtotal).toFixed(2)}`, 430, y, { width: 80, align: 'right' });
        doc.y = y + alto + 7;
      }

      if (doc.y + 65 > doc.page.height - doc.page.margins.bottom) doc.addPage();
      doc.moveDown(0.8).moveTo(350, doc.y).lineTo(547, doc.y).stroke('#cbd5e1');
      doc.moveDown(0.7).font('Helvetica-Bold').fontSize(15).fillColor('#142b4d')
        .text(`TOTAL: Bs ${Number(venta.total).toFixed(2)}`, 350, doc.y, { width: 197, align: 'right' });
      doc.moveDown(3).font('Helvetica').fontSize(9).fillColor('#64748b')
        .text('Gracias por su compra.', { align: 'center' });
      doc.end();
    });
    return { buffer, nombre: `comprobante-${venta.numero}.pdf` };
  }
}
