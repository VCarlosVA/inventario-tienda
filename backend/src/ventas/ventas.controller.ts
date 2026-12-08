import { Body, Controller, Get, Header, Param, ParseIntPipe, Post, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { UsuarioAutenticado } from '../auth/jwt-auth.guard';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { VentasService } from './ventas.service';

@ApiTags('Ventas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly service: VentasService) {}
  @Post() @ApiOperation({ summary: 'Registrar una venta con varios productos y descontar stock de forma atómica' })
  crear(@Body() dto: CrearVentaDto, @UsuarioActual() usuario: UsuarioAutenticado) { return this.service.crear(dto, usuario); }
  @Get() listar(@Query('limite') limite?: string) { return this.service.listar(Number(limite) || 30); }
  @Get(':id/comprobante') @Header('Cache-Control', 'no-store') @ApiProduces('application/pdf')
  async comprobante(@Param('id', ParseIntPipe) id: number) { const r = await this.service.comprobante(id); return new StreamableFile(r.buffer, { type: 'application/pdf', disposition: `attachment; filename="${r.nombre}"`, length: r.buffer.length }); }
  @Get(':id') obtener(@Param('id', ParseIntPipe) id: number) { return this.service.obtener(id); }
}
