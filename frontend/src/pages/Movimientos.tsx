import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Minus, Plus, RefreshCw } from 'lucide-react';
import { movimientosApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Boton, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import SelectorProducto from '../components/SelectorProducto';
import { useAvisos } from '../context/avisos';
import { bs } from '../lib/formato';
import type { Producto, Movimiento } from '../types';

type Tipo = 'entrada' | 'salida';
const MOTIVOS: Record<Tipo, [string, string][]> = {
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
const CANTIDAD_MAXIMA = 1_000_000;

export default function Movimientos() {
    const { avisar } = useAvisos();
    const [params, setParams] = useSearchParams();

    // ---------- Historial ----------
    const [datos, setDatos] = useState<Movimiento[]>([]);
    const [cargando, setCargando] = useState(true);
    const [errorLista, setErrorLista] = useState('');
    const [pagina, setPagina] = useState(1);
    const [limite, setLimite] = useState(20);
    const [total, setTotal] = useState(0);
    const [paginas, setPaginas] = useState(0);
    const [filtroTipo, setFiltroTipo] = useState('');
    const [filtroMotivo, setFiltroMotivo] = useState('');
    const [filtroProducto, setFiltroProducto] = useState<Producto | null>(null);
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    // Cada vez que cambia, se vuelve a pedir el historial (botón de actualizar y tras guardar)
    const [recarga, setRecarga] = useState(0);
    const ultimaPeticion = useRef(0);
    const filtroProductoId = filtroProducto?.id;
    const rangoInvalido = desde !== '' && hasta !== '' && desde > hasta;
    const hayFiltros =
        filtroTipo !== '' || filtroMotivo !== '' || filtroProducto !== null || desde !== '' || hasta !== '';
    // Motivos del filtro: los del tipo elegido o, sin tipo, todos sin repetir ("ajuste" está en ambos)
    const opcionesMotivo: [string, string][] = filtroTipo
        ? MOTIVOS[filtroTipo as Tipo]
        : [
              ...MOTIVOS.entrada,
              ...MOTIVOS.salida.filter((m) => !MOTIVOS.entrada.some((e) => e[0] === m[0])),
          ];

    // El historial se pide al servidor ya filtrado y paginado, nunca completo
    useEffect(() => {
        if (rangoInvalido) return;
        // Si se cambian los filtros rápido, una respuesta vieja no debe pisar a la nueva
        const peticion = ++ultimaPeticion.current;
        setCargando(true);
        setErrorLista('');
        movimientosApi
            .listar({
                pagina,
                limite,
                tipo: filtroTipo || undefined,
                motivo: filtroMotivo || undefined,
                productoId: filtroProductoId,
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
                setCargando(false);
            })
            .catch((e) => {
                if (peticion !== ultimaPeticion.current) return;
                setErrorLista(mensajeError(e));
                setCargando(false);
            });
    }, [pagina, limite, filtroTipo, filtroMotivo, filtroProductoId, desde, hasta, rangoInvalido, recarga]);

    function cambiarFiltroTipo(tipo: string) {
        setFiltroTipo(tipo);
        if (tipo && filtroMotivo && !MOTIVOS[tipo as Tipo].some((m) => m[0] === filtroMotivo)) {
            setFiltroMotivo('');
        }
        setPagina(1);
    }
    function limpiarFiltros() {
        setFiltroTipo('');
        setFiltroMotivo('');
        setFiltroProducto(null);
        setDesde('');
        setHasta('');
        setPagina(1);
    }

    // ---------- Formulario de registro ----------
    const [modal, setModal] = useState(false);
    const [producto, setProducto] = useState<Producto | null>(null);
    const [tipo, setTipo] = useState<Tipo>('salida');
    const [motivo, setMotivo] = useState('venta');
    const [cantidad, setCantidad] = useState('1');
    const [precio, setPrecio] = useState('');
    const [observacion, setObservacion] = useState('');
    const [errorForm, setErrorForm] = useState('');
    const [guardando, setGuardando] = useState(false);
    // Al cambiar, el buscador de producto se reinicia y recupera el cursor
    const [reinicio, setReinicio] = useState(0);
    const [registrados, setRegistrados] = useState(0);
    const cantidadRef = useRef<HTMLInputElement>(null);
    const productoId = producto?.id ?? null;

    const cantidadNum = Number(cantidad);
    const cantidadValida =
        cantidad.trim() !== '' &&
        Number.isInteger(cantidadNum) &&
        cantidadNum >= 1 &&
        cantidadNum <= CANTIDAD_MAXIMA;
    const excede = tipo === 'salida' && producto !== null && cantidadValida && cantidadNum > producto.stock;
    const stockDespues =
        producto && cantidadValida && !excede
            ? tipo === 'entrada'
                ? producto.stock + cantidadNum
                : producto.stock - cantidadNum
            : null;
    const quedaBajo = producto !== null && stockDespues !== null && stockDespues <= producto.stockMinimo;
    const requiereObservacion = motivo === 'ajuste' || motivo === 'merma';
    const precioDefecto = producto ? (tipo === 'entrada' ? producto.precioCompra : producto.precioVenta) : null;
    const precioNum = precio.trim() === '' ? undefined : Number(precio);
    const precioValido = precioNum === undefined || (Number.isFinite(precioNum) && precioNum >= 0);
    const puedeGuardar =
        producto !== null &&
        cantidadValida &&
        !excede &&
        precioValido &&
        (!requiereObservacion || observacion.trim() !== '') &&
        !guardando;

    // Al elegir un producto, el cursor pasa solo a la cantidad
    useEffect(() => {
        if (modal && productoId !== null) {
            cantidadRef.current?.focus();
            cantidadRef.current?.select();
        }
    }, [modal, productoId]);

    const abrirModal = useCallback((productoInicial: Producto | null = null) => {
        setProducto(productoInicial);
        setTipo('salida');
        setMotivo('venta');
        setCantidad('1');
        setPrecio('');
        setObservacion('');
        setErrorForm('');
        setRegistrados(0);
        setReinicio((n) => n + 1);
        setModal(true);
    }, []);

    // Acceso directo desde Productos: /movimientos?producto=ID abre el formulario con ese producto
    const productoParam = params.get('producto');
    const paramAtendido = useRef<string | null>(null);
    useEffect(() => {
        if (!productoParam) {
            paramAtendido.current = null;
            return;
        }
        if (paramAtendido.current === productoParam) return;
        paramAtendido.current = productoParam;
        // Se limpia la URL para que al recargar la página no se vuelva a abrir
        setParams({}, { replace: true });
        const id = Number(productoParam);
        if (!Number.isInteger(id) || id < 1) {
            avisar('error', 'El producto indicado no es válido.');
            return;
        }
        productosApi
            .obtener(id)
            .then((r) => abrirModal(r.data))
            .catch((e) => avisar('error', mensajeError(e)));
    }, [productoParam, setParams, avisar, abrirModal]);

    function cambiarTipo(nuevo: Tipo) {
        setTipo(nuevo);
        setMotivo(MOTIVOS[nuevo][0][0]);
        setPrecio('');
        setErrorForm('');
    }
    function ajustarCantidad(delta: number) {
        const actual = Number.isInteger(cantidadNum) ? cantidadNum : 0;
        setCantidad(String(Math.min(CANTIDAD_MAXIMA, Math.max(1, actual + delta))));
    }
    // Tras un error el stock pudo haber cambiado (otra persona vendió): se actualiza el producto elegido
    async function refrescarProducto(id: number) {
        try {
            const r = await productosApi.obtener(id);
            setProducto(r.data);
        } catch {
            avisar('aviso', 'No se pudo actualizar el stock del producto.');
        }
    }

    async function guardar(e: FormEvent) {
        e.preventDefault();
        if (!producto || !puedeGuardar) return;
        setErrorForm('');
        setGuardando(true);
        try {
            const r = await movimientosApi.crear({
                productoId: producto.id,
                tipo,
                motivo,
                cantidad: cantidadNum,
                precioUnitario: precioNum,
                observacion: observacion.trim() || undefined,
            });
            const resultante: number = r.data.movimiento?.stockResultante ?? stockDespues ?? 0;
            avisar(
                'exito',
                `${tipo === 'entrada' ? 'Entrada' : 'Salida'} registrada: ${cantidadNum} de ${producto.nombre}. Stock ahora: ${resultante}.`,
            );
            if (r.data.alertaStockBajo) {
                avisar(
                    'aviso',
                    `Stock bajo: de ${producto.nombre} quedan ${resultante} (mínimo ${producto.stockMinimo}).`,
                );
            }
            // El formulario sigue abierto para registrar otro movimiento seguido
            setProducto(null);
            setCantidad('1');
            setPrecio('');
            setObservacion('');
            setRegistrados((n) => n + 1);
            setReinicio((n) => n + 1);
            setPagina(1);
            setRecarga((n) => n + 1);
        } catch (err) {
            setErrorForm(mensajeError(err));
            void refrescarProducto(producto.id);
        } finally {
            setGuardando(false);
        }
    }

    return (
        <>
            <Encabezado
                titulo="Movimientos de stock"
                descripcion="Registra entradas y salidas. El historial es permanente."
                accion={
                    <Boton onClick={() => abrirModal()}>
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
                        aria-label="Actualizar"
                        onClick={() => setRecarga((n) => n + 1)}
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>
                <div className="filtros">
                    <div className="filtro-producto">
                        <span className="campo-etiqueta">Producto</span>
                        <SelectorProducto
                            producto={filtroProducto}
                            onChange={(p) => {
                                setFiltroProducto(p);
                                setPagina(1);
                            }}
                            placeholder="Todos los productos"
                            etiqueta="Filtrar por producto"
                            etiquetaQuitar="Quitar"
                        />
                    </div>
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
                                            {m.producto ? (
                                                <>
                                                    <strong>{m.producto.nombre}</strong>
                                                    <br />
                                                    <small className="ayuda">{m.producto.codigo}</small>
                                                </>
                                            ) : (
<<<<<<< HEAD
                                                `Producto #${m.productoId ?? '—'}`
=======
                                                `Producto #${(m as any).productoId}`
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                                            )}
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
                <Modal titulo="Registrar movimiento" cerrar={() => setModal(false)}>
                    <form className="formulario modal-form" onSubmit={guardar} noValidate>
                        <div className="campo">
                            <span className="campo-etiqueta">Producto</span>
                            <SelectorProducto
                                key={reinicio}
                                producto={producto}
                                onChange={(p) => {
                                    setProducto(p);
                                    setErrorForm('');
                                }}
                                autoFocus
                            />
                        </div>
                        <div className="campo">
                            <span className="campo-etiqueta">Tipo de movimiento</span>
                            <div className="segmentado" role="group" aria-label="Tipo de movimiento">
                                <button
                                    type="button"
                                    aria-pressed={tipo === 'salida'}
                                    className={tipo === 'salida' ? 'activo salida' : ''}
                                    onClick={() => cambiarTipo('salida')}
                                >
                                    Salida
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={tipo === 'entrada'}
                                    className={tipo === 'entrada' ? 'activo entrada' : ''}
                                    onClick={() => cambiarTipo('entrada')}
                                >
                                    Entrada
                                </button>
                            </div>
                        </div>
                        <div className="form-grid">
                            <label>
                                Motivo
                                <select
                                    value={motivo}
                                    onChange={(e) => {
                                        setMotivo(e.target.value);
                                        setErrorForm('');
                                    }}
                                >
                                    {MOTIVOS[tipo].map((m) => (
                                        <option key={m[0]} value={m[0]}>
                                            {m[1]}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <div className="campo">
                                <label htmlFor="mov-cantidad" className="campo-etiqueta">
                                    Cantidad
                                </label>
                                <div className="cantidad-control">
                                    <button
                                        type="button"
                                        aria-label="Restar uno"
                                        disabled={!cantidadValida || cantidadNum <= 1}
                                        onClick={() => ajustarCantidad(-1)}
                                    >
                                        <Minus size={17} />
                                    </button>
                                    <input
                                        id="mov-cantidad"
                                        ref={cantidadRef}
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={CANTIDAD_MAXIMA}
                                        step={1}
                                        value={cantidad}
                                        aria-invalid={excede || (cantidad !== '' && !cantidadValida)}
                                        onChange={(e) => {
                                            setCantidad(e.target.value);
                                            setErrorForm('');
                                        }}
                                    />
                                    <button
                                        type="button"
                                        aria-label="Sumar uno"
                                        onClick={() => ajustarCantidad(1)}
                                    >
                                        <Plus size={17} />
                                    </button>
                                </div>
                            </div>
                        </div>
                        {cantidad !== '' && !cantidadValida && (
                            <span className="texto-error">Indica una cantidad entera de 1 en adelante.</span>
                        )}
                        {excede && producto && (
                            <span className="texto-error" role="alert">
                                Solo hay {producto.stock} {producto.unidad} de {producto.nombre}.
                            </span>
                        )}
                        {producto && (
                            <div
                                className={`vista-stock ${excede ? 'vista-error' : quedaBajo ? 'vista-bajo' : ''}`}
                                role="status"
                            >
                                <span>
                                    Stock actual <strong>{producto.stock}</strong>
                                </span>
                                {stockDespues !== null && (
                                    <>
                                        <ArrowRight size={16} aria-hidden="true" />
                                        <span>
                                            Quedará <strong>{stockDespues}</strong>
                                        </span>
                                        {quedaBajo && <span>(en o bajo el mínimo de {producto.stockMinimo})</span>}
                                    </>
                                )}
                            </div>
                        )}
                        <label>
                            Precio unitario (Bs)
                            <input
                                type="number"
                                min={0}
                                step="0.01"
                                inputMode="decimal"
                                value={precio}
                                placeholder={precioDefecto !== null ? precioDefecto.toFixed(2) : 'Opcional'}
                                aria-invalid={!precioValido}
                                onChange={(e) => setPrecio(e.target.value)}
                            />
                            <span className="ayuda">
                                {precioDefecto !== null
                                    ? `Si lo dejas vacío se usa ${bs(precioDefecto)} (precio de ${tipo === 'entrada' ? 'compra' : 'venta'}).`
                                    : 'Si lo dejas vacío se usa el precio del producto.'}
                            </span>
                        </label>
                        {requiereObservacion && (
                            <label>
                                Observación (obligatoria)
                                <textarea
                                    maxLength={255}
                                    value={observacion}
                                    onChange={(e) => setObservacion(e.target.value)}
                                />
                            </label>
                        )}
                        {errorForm && (
                            <div className="alerta error" role="alert">
                                {errorForm}
                            </div>
                        )}
                        <div className="modal-acciones">
                            {registrados > 0 && (
                                <span className="ayuda modal-contador">
                                    Registrados en esta ventana: {registrados}
                                </span>
                            )}
                            <Boton kind="secundario" onClick={() => setModal(false)}>
                                Cerrar
                            </Boton>
                            <Boton type="submit" disabled={!puedeGuardar}>
                                {guardando
                                    ? 'Registrando...'
                                    : tipo === 'entrada'
                                      ? 'Registrar entrada'
                                      : 'Registrar salida'}
                            </Boton>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}
