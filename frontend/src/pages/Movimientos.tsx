import { useEffect, useState, type FormEvent } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { movimientosApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Boton, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import type { Producto, Movimiento } from '../types';
const motivos: any = {
    entrada: [
        ['compra', 'Compra'],
        ['inventario_inicial', 'Inventario inicial'],
        ['devolucion_cliente', 'Devolución de cliente'],
        ['ajuste', 'Ajuste'],
    ],
    salida: [
        ['venta', 'Venta'],
        ['merma', 'Merma'],
        ['devolucion_proveedor', 'Devolución a proveedor'],
        ['ajuste', 'Ajuste'],
    ],
};
export default function Movimientos() {
    const [datos, D] = useState<Movimiento[]>([]),
        [productos, P] = useState<Producto[]>([]),
        [cargando, C] = useState(true),
        [modal, M] = useState(false),
        [error, E] = useState(''),
        [form, F] = useState<any>({
            productoId: '',
            tipo: 'entrada',
            motivo: 'compra',
            cantidad: 1,
            precioUnitario: '',
            observacion: '',
        });
    async function cargar() {
        C(true);
        try {
            const [a, b] = await Promise.all([
                movimientosApi.listar({ pagina: 1, limite: 100 }),
                productosApi.listar({ pagina: 1, limite: 100 }),
            ]);
            D(a.data.datos || []);
            P(b.data.datos || []);
        } catch (e) {
            E(mensajeError(e));
        } finally {
            C(false);
        }
    }
    useEffect(() => {
        void cargar();
    }, []);
    function cambiarTipo(tipo: string) {
        F((f: any) => ({ ...f, tipo, motivo: motivos[tipo][0][0] }));
    }
    async function guardar(e: FormEvent) {
        e.preventDefault();
        E('');
        try {
            await movimientosApi.crear({
                ...form,
                productoId: Number(form.productoId),
                cantidad: Number(form.cantidad),
                precioUnitario:
                    form.precioUnitario === '' ? undefined : Number(form.precioUnitario),
                observacion: form.observacion || undefined,
            });
            M(false);
            F({
                productoId: '',
                tipo: 'entrada',
                motivo: 'compra',
                cantidad: 1,
                precioUnitario: '',
                observacion: '',
            });
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        }
    }
    const requiere = ['ajuste', 'merma'].includes(form.motivo);
    return (
        <>
            <Encabezado
                titulo="Movimientos de stock"
                descripcion="Registra entradas y salidas. El historial es permanente."
                accion={
                    <Boton onClick={() => M(true)}>
                        <Plus size={17} /> Registrar movimiento
                    </Boton>
                }
            />
            {error && <div className="alerta error">{error}</div>}
            <div className="panel tabla-panel">
                <div className="tabla-toolbar">
                    <strong>Historial de movimientos</strong>
                    <button className="icon-btn" onClick={() => void cargar()}>
                        <RefreshCw size={17} />
                    </button>
                </div>
                {cargando ? (
                    <Cargando />
                ) : datos.length === 0 ? (
                    <Vacio />
                ) : (
                    <div className="tabla-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Producto</th>
                                    <th>Tipo</th>
                                    <th>Motivo</th>
                                    <th>Cantidad</th>
                                    <th>Stock anterior</th>
                                    <th>Stock resultante</th>
                                    <th>Usuario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {datos.map((m) => (
                                    <tr key={m.id}>
                                        <td>{new Date(m.creadoEn).toLocaleString('es-BO')}</td>
                                        <td>
                                            {m.producto?.nombre ||
                                                `Producto #${(m as any).productoId}`}
                                        </td>
                                        <td>
                                            <span
                                                className={`etiqueta ${m.tipo === 'entrada' ? 'entrada' : 'salida'}`}
                                            >
                                                {m.tipo}
                                            </span>
                                        </td>
                                        <td>{m.motivo.replace(/_/g, ' ')}</td>
                                        <td>{m.cantidad}</td>
                                        <td>{m.stockAnterior}</td>
                                        <td>
                                            <strong>{m.stockResultante}</strong>
                                        </td>
                                        <td>{m.usuario?.nombre || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {modal && (
                <Modal titulo="Registrar movimiento" cerrar={() => M(false)}>
                    <form className="formulario modal-form" onSubmit={guardar}>
                        <label>
                            Producto
                            <select
                                required
                                value={form.productoId}
                                onChange={(e) => F({ ...form, productoId: e.target.value })}
                            >
                                <option value="">Seleccionar producto...</option>
                                {productos.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.codigo} — {p.nombre} (stock: {p.stock})
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="form-grid">
                            <label>
                                Tipo
                                <select
                                    value={form.tipo}
                                    onChange={(e) => cambiarTipo(e.target.value)}
                                >
                                    <option value="entrada">Entrada</option>
                                    <option value="salida">Salida</option>
                                </select>
                            </label>
                            <label>
                                Motivo
                                <select
                                    value={form.motivo}
                                    onChange={(e) => F({ ...form, motivo: e.target.value })}
                                >
                                    {motivos[form.tipo].map((m: string[]) => (
                                        <option key={m[0]} value={m[0]}>
                                            {m[1]}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Cantidad
                                <input
                                    type="number"
                                    min="1"
                                    max="1000000"
                                    step="1"
                                    value={form.cantidad}
                                    onChange={(e) => F({ ...form, cantidad: e.target.value })}
                                    required
                                />
                            </label>
                            <label>
                                Precio unitario (opcional)
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.precioUnitario}
                                    onChange={(e) => F({ ...form, precioUnitario: e.target.value })}
                                />
                            </label>
                        </div>
                        {requiere && (
                            <label>
                                Observación (obligatoria)
                                <textarea
                                    maxLength={255}
                                    value={form.observacion}
                                    onChange={(e) => F({ ...form, observacion: e.target.value })}
                                    required
                                />
                            </label>
                        )}
                        {error && <div className="alerta error">{error}</div>}
                        <div className="modal-acciones">
                            <Boton kind="secundario" onClick={() => M(false)}>
                                Cancelar
                            </Boton>
                            <Boton type="submit">Registrar</Boton>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}
