import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Rol } from '../usuarios/rol.enum';
import { CreateProductoDto } from './dto/create-producto.dto';
import { ListarProductosDto } from './dto/listar-productos.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { ProductosService } from './productos.service';

interface ArchivoImagen {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname: string;
}

// Consultar, crear y editar: cualquier usuario autenticado.
// Eliminar, restaurar y ver eliminados: solo administrador.
@ApiTags('Productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('productos')
export class ProductosController {
  constructor(private readonly service: ProductosService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar productos con búsqueda, filtros (categoría, proveedor, stock bajo) y paginación',
  })
  findAll(@Query() filtros: ListarProductosDto) {
    return this.service.findAll(filtros);
  }

  // Debe ir antes de ":id" para que "eliminados" no se interprete como un id
  @Get('eliminados')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Listar productos eliminados (para poder restaurarlos)' })
  findEliminados() {
    return this.service.findEliminados();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un producto (el stock inicia en 0)' })
  create(@Body() dto: CreateProductoDto) {
    return this.service.create(dto);
  }

  @Post(':id/imagen')
  @UseInterceptors(
    FileInterceptor('imagen', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, archivo, callback) => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.mimetype)) {
          callback(new BadRequestException('La imagen debe estar en formato JPG, PNG o WEBP'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { imagen: { type: 'string', format: 'binary' } },
      required: ['imagen'],
    },
  })
  @ApiOperation({ summary: 'Subir o reemplazar la imagen de un producto (máximo 5 MB)' })
  subirImagen(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() archivo: ArchivoImagen,
  ) {
    return this.service.subirImagen(id, archivo);
  }

  @Delete(':id/imagen')
  @ApiOperation({ summary: 'Quitar la imagen de un producto' })
  quitarImagen(@Param('id', ParseIntPipe) id: number) {
    return this.service.quitarImagen(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar un producto (el stock no se edita aquí)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(Rol.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Patch(':id/restaurar')
  @Roles(Rol.ADMIN)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.service.restore(id);
  }
}