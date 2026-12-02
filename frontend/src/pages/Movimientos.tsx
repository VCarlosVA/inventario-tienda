import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { movimientosApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Boton, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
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
    const [datos, setDatos] = useState<Movimiento[]>([]),
        [productos, P] = useState<Producto[]>([]),
        [cargando, C] = useState(true),
        [modal, M] = useState(false),
        [error, E] = useState(''),
        [errorLista, setErrorLista] = useState(''),
        [pagina, setPagina] = useState(1),
        [limite, setLimite] = useState(20),
        [total, setTotal] = useState(0),
        [paginas, setPaginas] = useState(0),
        [filtroTipo, setFiltroTipo] = useState(''),
        [filtroMotivo, setFiltroMotivo] = useState(''),
        [desde, setDesde] = useState(''),
        [hasta, setHasta] = useState(''),
        // Cada vez que cambia, se vuelve a pedir el historial (botón de actualizar y tras guardar)
        [recarga, setRecarga] = useState(0),
        [form, F] = useState<any>({
            productoId: '',
            tipo: 'entrada',
            motivo: 'compra',
            cantidad: 1,
            precioUnitario: '',
            observacion: '',
        });
    const ultimaPeticion = useRef(0);
    const rangoInvalido = desde !== '' && hasta !== '' && desde > hasta;
    const hayFiltros = filtroTipo !== '' || filtroMotivo !== '' || desde !== '' || hasta !== '';
    // Motivos del filtro: los del tipo elegido o, sin tipo, todos sin repetir ("ajuste" está en ambos)
    const opcionesMotivo: string[][] = filtroTipo
        ? motivos[filtroTipo]
        : [
              ...motivos.entrada,
              ...motivos.salida.filter(
                  (m: string[]) => !motivos.entrada.some((e: string[]) => e[0] === m[0]),
              ),
          ];
    // El historial se pide al servidor ya filtrado y paginado, nunca completo
    useEffect(() => {
        if (rangoInvalido) return;
        // Si se cambian los filtros rápido, una respuesta vieja no debe pisar a la nueva
        const peticion = ++ultimaPeticion.current;
        C(true);
        setErrorLista('');
        movimientosApi
            .listar({
                pagina,
                limite,
                tipo: filtroTipo || undefined,
                motivo: filtroMotivo || undefined,
                // Fechas de calendario en hora de Bolivia (UTC-4, sin horario de verano)
                desde: desde ? `${desde}T00:00:00-04:00` : undefined,
                hasta: hasta ? `${hasta}T23:59:59.999-04:00` : undefined,
            })
            .then((r) => {
                if (peticion !== ultimaPeticion.current) return;
                const d = r.data;
                // Si la página quedó vacía, se retrocede a la última que existe
                if (d.paginas > 0 && pagina > d.paginas) {
                    setPagina(d.paginas);
                    return;
                }
                setDatos(d.datos || []);
                setTotal(d.total ?? 0);
                setPaginas(d.paginas ?? 0);
                C(false);
            })
            .catch((e) => {
                if (peticion !== ultimaPeticion.current) return;
                setErrorLista(mensajeError(e));
                C(false);
            });
    }, [pagina, limite, filtroTipo, filtroMotivo, desde, hasta, rangoInvalido, recarga]);
    // Productos para elegir en el formulario de registro (el stock se actualiza tras cada movimiento)
    async function cargarProductos() {
        try {
            const r = await productosApi.listar({ pagina: 1, limite: 100 });
            P(r.data.datos || []);
        } catch (e) {
            setErrorLista(mensajeError(e));
        }
    }
    useEffect(() => {
        void cargarProductos();
    }, []);
    function cambiarFiltroTipo(tipo: string) {
        setFiltroTipo(tipo);
        if (tipo && filtroMotivo && !motivos[tipo].some((m: string[]) => m[0] === filtroMotivo)) {
            setFiltroMotivo('');
        }
        setPagina(1);
    }
    function limpiarFiltros() {
        setFiltroTipo('');
        setFiltroMotivo('');
        setDesde('');
        setHasta('');
        setPagina(1);
    }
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
            setPagina(1);
            setRecarga((n) => n + 1);
            await cargarProductos();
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
            {errorLista && <div className="alerta error">{errorLista}</div>}
            <div className="panel tabla-panel">
                <div className="tabla-toolbar">
                    <strong>Historial de movimientos</strong>
                    <button
                        className="icon-btn"
                        title="Actualizar"
                        onClick={() => setRecarga((n) => n + 1)}
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>
                <div className="filtros">
                    <label>
                        Tipo
                        <select value={filtroTipo} onChange={(e) => cambiarFiltroTipo(e.target.value)}>
                            <option value="">Todos</option>
                            <option value="entrada">Entradas</option>
                            <option value="salida">Salidas</option>
                        </select>
                    </label>
                    <label>
                        Motivo
                        <select
                            value={filtroMotivo}
                            onChange={(e) => {
                                setFiltroMotivo(e.target.value);
                                setPagina(1);
                            }}
                        >
                            <option value="">Todos</option>
                            {opcionesMotivo.map((m) => (
                                <option key={m[0]} value={m[0]}>
                                    {m[1]}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Desde
                        <input
                            type="date"
                            value={desde}
                            max={hasta || undefined}
                            onChange={(e) => {
                                setDesde(e.target.value);
                                setPagina(1);
                            }}
                        />
                    </label>
                    <label>
                        Hasta
                        <input
                            type="date"
                            value={hasta}
                            min={desde || undefined}
                            onChange={(e) => {
                                setHasta(e.target.value);
                                setPagina(1);
                            }}
                        />
                    </label>
                    {hayFiltros && (
                        <button type="button" className="btn btn-secundario" onClick={limpiarFiltros}>
                            Limpiar filtros
                        </button>
                    )}
                </div>
                {rangoInvalido && (
                    <div className="alerta error">La fecha "desde" no puede ser posterior a "hasta".</div>
                )}
                {cargando && datos.length === 0 ? (
                    <Cargando />
                ) : datos.length === 0 ? (
                    <Vacio
                        texto={
                            hayFiltros
                                ? 'No hay movimientos con esos filtros.'
                                : 'Todavía no hay movimientos registrados.'
                        }
                    />
                ) : (
                    <div className={`tabla-scroll ${cargando ? 'tabla-actualizando' : ''}`}>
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
                <Paginacion
                    pagina={pagina}
                    paginas={paginas}
                    total={total}
                    limite={limite}
                    onPagina={setPagina}
                    onLimite={(n) => {
                        setLimite(n);
                        setPagina(1);
                    }}
                />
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
