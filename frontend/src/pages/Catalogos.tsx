import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { categoriasApi, proveedoresApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { useAuth } from '../context/AuthContext';
import type { Categoria, Proveedor, Producto } from '../types';
import { Boton, Buscador, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { useDebounce } from '../hooks/useDebounce';
type Tipo = 'productos' | 'categorias' | 'proveedores';
const configs: any = {
    categorias: {
        titulo: 'Categorías',
        desc: 'Organiza los productos por familias.',
        api: categoriasApi,
        campos: [
            ['nombre', 'Nombre', 'text', true],
            ['descripcion', 'Descripción', 'text', false],
        ],
    },
    proveedores: {
        titulo: 'Proveedores',
        desc: 'Administra los datos de tus proveedores.',
        api: proveedoresApi,
        campos: [
            ['nombre', 'Nombre', 'text', true],
            ['contacto', 'Contacto', 'text', false],
            ['telefono', 'Teléfono', 'tel', false],
            ['correo', 'Correo', 'email', false],
            ['direccion', 'Dirección', 'text', false],
        ],
    },
    productos: {
        titulo: 'Productos',
        desc: 'Consulta y administra el catálogo y sus precios.',
        api: productosApi,
        campos: [
            ['codigo', 'Código', 'text', true],
            ['nombre', 'Nombre', 'text', true],
            ['descripcion', 'Descripción', 'text', false],
            ['categoriaId', 'Categoría', 'categoria', true],
            ['proveedorId', 'Proveedor', 'proveedor', true],
            ['precioCompra', 'Precio de compra', 'number', true],
            ['precioVenta', 'Precio de venta', 'number', true],
            ['stockMinimo', 'Stock mínimo', 'number', false],
            ['unidad', 'Unidad de medida', 'unidad', true],
        ],
    },
};

// Texto opcional: vacío -> null. Así se puede BORRAR un dato ya guardado (el backend acepta null)
// y no se envía "" (que el backend rechaza en teléfono y correo).
function textoOpcional(valor: unknown): string | null {
    const texto = typeof valor === 'string' ? valor.trim() : '';
    return texto === '' ? null : texto;
}
export default function Catalogos({ tipo }: { tipo: Tipo }) {
    const cfg = configs[tipo],
        { usuario } = useAuth(),
        admin = usuario?.rol === 'administrador';
    const [datos, S] = useState<any[]>([]),
        [categorias, C] = useState<Categoria[]>([]),
        [proveedores, P] = useState<Proveedor[]>([]),
        [busqueda, B] = useState(''),
        [cargando, L] = useState(true),
        [error, E] = useState(''),
        [modal, M] = useState(false),
        [edicion, ED] = useState<any>(null),
        [form, F] = useState<any>({}),
        [eliminados, EL] = useState(false),
        [guardando, G] = useState(false),
        [pagina, setPagina] = useState(1),
        [limite, setLimite] = useState(20),
        [total, setTotal] = useState(0),
        [paginas, setPaginas] = useState(0),
        [filtroCategoria, setFiltroCategoria] = useState(''),
        [filtroProveedor, setFiltroProveedor] = useState(''),
        [soloBajo, setSoloBajo] = useState(false);
    // Los productos activos se buscan, filtran y paginan EN EL SERVIDOR. El resto (categorías,
    // proveedores y los eliminados) son listas cortas y se filtran en el navegador.
    const porServidor = tipo === 'productos' && !eliminados;
    const busquedaDiferida = useDebounce(busqueda, 350);
    const textoServidor = porServidor ? busquedaDiferida.trim() : '';
    const ultimaPeticion = useRef(0);
    const hayFiltros =
        porServidor && (busqueda.trim() !== '' || filtroCategoria !== '' || filtroProveedor !== '' || soloBajo);
    function limpiarFiltros() {
        B('');
        setFiltroCategoria('');
        setFiltroProveedor('');
        setSoloBajo(false);
        setPagina(1);
    }
    async function cargar() {
        // Si el usuario sigue escribiendo, una respuesta vieja no debe pisar a la nueva
        const peticion = ++ultimaPeticion.current;
        L(true);
        E('');
        try {
            const r =
                tipo === 'productos'
                    ? eliminados
                        ? await productosApi.eliminados()
                        : await productosApi.listar({
                              pagina,
                              limite,
                              buscar: textoServidor || undefined,
                              categoriaId: filtroCategoria || undefined,
                              proveedorId: filtroProveedor || undefined,
                              stockBajo: soloBajo || undefined,
                          })
                    : tipo === 'categorias'
                      ? eliminados
                          ? await categoriasApi.eliminadas()
                          : await categoriasApi.listar()
                      : eliminados
                        ? await proveedoresApi.eliminados()
                        : await proveedoresApi.listar();
            if (peticion !== ultimaPeticion.current) return;
            const d = r.data;
            if (Array.isArray(d)) {
                S(d);
            } else {
                // Si la página quedó vacía (por ejemplo, al eliminar el último de la página), se retrocede
                if (d.paginas > 0 && pagina > d.paginas) {
                    setPagina(d.paginas);
                    return;
                }
                S(d.datos || []);
                setTotal(d.total ?? 0);
                setPaginas(d.paginas ?? 0);
            }
        } catch (e) {
            if (peticion === ultimaPeticion.current) E(mensajeError(e));
        } finally {
            if (peticion === ultimaPeticion.current) L(false);
        }
    }
    useEffect(() => {
        void cargar();
    }, [tipo, eliminados, pagina, limite, textoServidor, filtroCategoria, filtroProveedor, soloBajo]);
    // Categorías y proveedores para los filtros y los formularios de producto
    useEffect(() => {
        if (tipo !== 'productos') return;
        void Promise.all([categoriasApi.listar(), proveedoresApi.listar()])
            .then(([a, b]) => {
                C(a.data);
                P(b.data);
            })
            .catch((e) => E(mensajeError(e)));
    }, [tipo]);
    const filtrados = useMemo(
        () =>
            porServidor
                ? datos
                : datos.filter((x) => JSON.stringify(x).toLowerCase().includes(busqueda.toLowerCase())),
        [datos, busqueda, porServidor],
    );
    function nuevo() {
        ED(null);
        F(
            tipo === 'productos'
                ? {
                      codigo: '',
                      nombre: '',
                      descripcion: '',
                      categoriaId: '',
                      proveedorId: '',
                      precioCompra: '',
                      precioVenta: '',
                      stockMinimo: 0,
                      unidad: 'unidad',
                  }
                : {},
        );
        M(true);
    }
    function editar(x: any) {
        ED(x);
        F(
            tipo === 'productos'
                ? { ...x, categoriaId: String(x.categoriaId), proveedorId: String(x.proveedorId) }
                : { ...x },
        );
        M(true);
    }
    async function guardar(e: FormEvent) {
        e.preventDefault();
        G(true);
        E('');
        try {
            // Se arma el cuerpo con SOLO los campos que acepta el backend. Un campo de más
            // (id, fechas, etc.) es rechazado con 400 por la validación del servidor.
            let d: Record<string, unknown>;
            if (tipo === 'productos') {
                d = {
                    codigo: form.codigo,
                    nombre: form.nombre,
                    descripcion: textoOpcional(form.descripcion),
                    categoriaId: Number(form.categoriaId),
                    proveedorId: Number(form.proveedorId),
                    precioCompra: Number(form.precioCompra),
                    precioVenta: Number(form.precioVenta),
                    stockMinimo: Number(form.stockMinimo || 0),
                    unidad: form.unidad,
                };
            } else if (tipo === 'categorias') {
                d = { nombre: form.nombre, descripcion: textoOpcional(form.descripcion) };
            } else {
                d = {
                    nombre: form.nombre,
                    contacto: textoOpcional(form.contacto),
                    telefono: textoOpcional(form.telefono),
                    correo: textoOpcional(form.correo),
                    direccion: textoOpcional(form.direccion),
                };
            }
            if (edicion) await cfg.api.editar(edicion.id, d);
            else await cfg.api.crear(d);
            M(false);
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        } finally {
            G(false);
        }
    }
    async function eliminar(x: any) {
        if (!confirm(`¿Eliminar ${x.nombre}?`)) return;
        try {
            await cfg.api.eliminar(x.id);
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        }
    }
    async function restaurar(x: any) {
        try {
            await cfg.api.restaurar(x.id);
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        }
    }
    const campos = cfg.campos;
    return (
        <>
            <Encabezado
                titulo={cfg.titulo}
                descripcion={cfg.desc}
                accion={
                    <Boton onClick={nuevo}>
                        <Plus size={17} /> Nuevo{' '}
                        {tipo === 'productos'
                            ? 'producto'
                            : tipo === 'categorias'
                              ? 'categoría'
                              : 'proveedor'}
                    </Boton>
                }
            />
            {error && <div className="alerta error">{error}</div>}
            <div className="panel tabla-panel">
                <div className="tabla-toolbar">
                    <Buscador
                        valor={busqueda}
                        onChange={(v) => {
                            B(v);
                            setPagina(1);
                        }}
                        placeholder={
                            tipo === 'productos' ? 'Buscar por nombre o código...' : 'Buscar en el catálogo...'
                        }
                    />
                    {admin && (
                        <button
                            className={`btn ${eliminados ? 'btn-primario' : 'btn-secundario'}`}
                            onClick={() => EL((v) => !v)}
                        >
                            {eliminados ? 'Ver activos' : 'Ver eliminados'}
                        </button>
                    )}
                    <button className="icon-btn" onClick={() => void cargar()} title="Actualizar">
                        <RefreshCw size={17} />
                    </button>
                </div>
                {porServidor && (
                    <div className="filtros">
                        <label>
                            Categoría
                            <select
                                value={filtroCategoria}
                                onChange={(e) => {
                                    setFiltroCategoria(e.target.value);
                                    setPagina(1);
                                }}
                            >
                                <option value="">Todas</option>
                                {categorias.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Proveedor
                            <select
                                value={filtroProveedor}
                                onChange={(e) => {
                                    setFiltroProveedor(e.target.value);
                                    setPagina(1);
                                }}
                            >
                                <option value="">Todos</option>
                                {proveedores.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="filtro-check">
                            <input
                                type="checkbox"
                                checked={soloBajo}
                                onChange={(e) => {
                                    setSoloBajo(e.target.checked);
                                    setPagina(1);
                                }}
                            />
                            Solo stock bajo
                        </label>
                        {hayFiltros && (
                            <button type="button" className="btn btn-secundario" onClick={limpiarFiltros}>
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}
                {cargando && datos.length === 0 ? (
                    <Cargando />
                ) : filtrados.length === 0 ? (
                    <Vacio
                        texto={
                            hayFiltros
                                ? 'Ningún producto coincide con la búsqueda o los filtros.'
                                : 'No hay registros para mostrar.'
                        }
                    />
                ) : (
                    <div className={`tabla-scroll ${cargando ? 'tabla-actualizando' : ''}`}>
                        <table>
                            <thead>
                                <tr>
                                    {(tipo === 'productos'
                                        ? [
                                              'Código',
                                              'Producto',
                                              'Categoría',
                                              'Proveedor',
                                              'Stock',
                                              'P. compra',
                                              'P. venta',
                                          ]
                                        : tipo === 'categorias'
                                          ? ['Nombre', 'Descripción']
                                          : ['Proveedor', 'Contacto', 'Teléfono', 'Correo']
                                    ).map((h) => (
                                        <th key={h}>{h}</th>
                                    ))}
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtrados.map((x) => (
                                    <tr key={x.id}>
                                        {tipo === 'productos' ? (
                                            <>
                                                <td>
                                                    <strong>{x.codigo}</strong>
                                                </td>
                                                <td>{x.nombre}</td>
                                                <td>
                                                    {x.categoria?.nombre ||
                                                        categorias.find(
                                                            (c) => c.id === x.categoriaId,
                                                        )?.nombre ||
                                                        '—'}
                                                </td>
                                                <td>
                                                    {x.proveedor?.nombre ||
                                                        proveedores.find(
                                                            (p) => p.id === x.proveedorId,
                                                        )?.nombre ||
                                                        '—'}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`estado-stock ${x.stock <= x.stockMinimo ? 'stock-bajo' : ''}`}
                                                    >
                                                        {x.stock} {x.unidad}
                                                    </span>
                                                </td>
                                                <td>{Number(x.precioCompra).toFixed(2)} Bs</td>
                                                <td>{Number(x.precioVenta).toFixed(2)} Bs</td>
                                            </>
                                        ) : tipo === 'categorias' ? (
                                            <>
                                                <td>
                                                    <strong>{x.nombre}</strong>
                                                </td>
                                                <td>{x.descripcion || '—'}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td>
                                                    <strong>{x.nombre}</strong>
                                                </td>
                                                <td>{x.contacto || '—'}</td>
                                                <td>{x.telefono || '—'}</td>
                                                <td>{x.correo || '—'}</td>
                                            </>
                                        )}
                                        <td>
                                            <div className="acciones">
                                                {eliminados ? (
                                                    <button
                                                        className="accion-btn verde"
                                                        onClick={() => void restaurar(x)}
                                                        title="Restaurar"
                                                    >
                                                        <RefreshCw size={16} />
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            className="accion-btn"
                                                            onClick={() => editar(x)}
                                                            title="Editar"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        {admin && (
                                                            <button
                                                                className="accion-btn rojo"
                                                                onClick={() => void eliminar(x)}
                                                                title="Eliminar"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {porServidor && (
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
                )}
            </div>
            {modal && (
                <Modal
                    titulo={
                        edicion
                            ? `Editar ${tipo === 'productos' ? 'producto' : tipo === 'categorias' ? 'categoría' : 'proveedor'}`
                            : `Nuevo ${tipo === 'productos' ? 'producto' : tipo === 'categorias' ? 'categoría' : 'proveedor'}`
                    }
                    cerrar={() => M(false)}
                >
                    <form className="formulario modal-form" onSubmit={guardar}>
                        <div className="form-grid">
                            {campos.map(([k, label, kind, req]: any) => (
                                <label key={k}>
                                    {label}
                                    {kind === 'categoria' || kind === 'proveedor' ? (
                                        <select
                                            value={form[k] || ''}
                                            onChange={(e) => F({ ...form, [k]: e.target.value })}
                                            required={req}
                                        >
                                            <option value="">Seleccionar...</option>
                                            {(kind === 'categoria' ? categorias : proveedores).map(
                                                (o: any) => (
                                                    <option key={o.id} value={o.id}>
                                                        {o.nombre}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    ) : kind === 'unidad' ? (
                                        <select
                                            value={form[k] || 'unidad'}
                                            onChange={(e) => F({ ...form, [k]: e.target.value })}
                                        >
                                            <option value="unidad">Unidad</option>
                                            <option value="kg">Kilogramo</option>
                                            <option value="litro">Litro</option>
                                            <option value="paquete">Paquete</option>
                                            <option value="caja">Caja</option>
                                        </select>
                                    ) : (
                                        <input
                                            type={kind}
                                            value={form[k] ?? ''}
                                            onChange={(e) => F({ ...form, [k]: e.target.value })}
                                            required={req}
                                            min={kind === 'number' ? 0 : undefined}
                                            step={kind === 'number' ? '0.01' : undefined}
                                        />
                                    )}
                                </label>
                            ))}
                        </div>
                        {error && <div className="alerta error">{error}</div>}
                        <div className="modal-acciones">
                            <Boton kind="secundario" onClick={() => M(false)}>
                                Cancelar
                            </Boton>
                            <Boton type="submit" disabled={guardando}>
                                {guardando ? 'Guardando...' : 'Guardar cambios'}
                            </Boton>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}
