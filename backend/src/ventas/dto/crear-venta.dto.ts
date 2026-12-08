import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export class ItemVentaDto {
  @Type(() => Number) @IsInt() @Min(1) productoId: number;
  @Type(() => Number) @IsInt() @Min(1) @Max(1000000) cantidad: number;
}

export class CrearVentaDto {
  @IsArray() @ArrayMinSize(1, { message: 'Agrega al menos un producto a la venta' })
  @ValidateNested({ each: true }) @Type(() => ItemVentaDto) items: ItemVentaDto[];
  @IsString() @IsIn(['efectivo', 'qr', 'tarjeta', 'transferencia'], { message: 'Método de pago no válido' }) metodoPago: string;
  @IsOptional() @IsString() @MaxLength(255) observacion?: string;
}
