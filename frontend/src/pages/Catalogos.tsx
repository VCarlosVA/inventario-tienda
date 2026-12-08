<<<<<<< HEAD
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
=======
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, ImagePlus, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { categoriasApi, proveedoresApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { useAuth } from '../context/AuthContext';
import type { Categoria, Proveedor, Producto } from '../types';
import { Boton, Buscador, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { useDebounce } from '../hooks/useDebounce';
import { useConfirmacion } from '../hooks/useConfirmacion';
import { useAvisos } from '../context/avisos';
type Tipo = 'productos' | 'categorias' | 'proveedores';
type TipoCampo = 'text' | 'tel' | 'email' | 'number' | 'categoria' | 'proveedor' | 'unidad';
type Campo = readonly [clave: string, etiqueta: string, tipo: TipoCampo, requerido: boolean];

type RegistroCatalogo = Producto | Categoria | Proveedor;
type FormularioCatalogo = Record<string, unknown> & {
    imagenArchivo?: File | null;
    quitarImagen?: boolean;
};

type ApiCatalogo = {
    crear: (datos: unknown) => Promise<unknown>;
    editar: (id: number, datos: unknown) => Promise<unknown>;
    eliminar: (id: number) => Promise<unknown>;
    restaurar: (id: number) => Promise<unknown>;
};

type ConfiguracionCatalogo = {
    titulo: string;
    desc: string;
    api: ApiCatalogo;
    campos: Campo[];
};

const configs: Record<Tipo, ConfiguracionCatalogo> = {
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

function esProducto(registro: RegistroCatalogo): registro is Producto {
    return 'codigo' in registro;
}

function obtenerDatos(respuesta: unknown): unknown {
    if (typeof respuesta !== 'object' || respuesta === null || !('data' in respuesta)) {
        return undefined;
    }
    return respuesta.data;
}

function esPagina<T>(valor: unknown): valor is { datos: T[]; total: number; paginas: number } {
    if (typeof valor !== 'object' || valor === null) return false;
    const pagina = valor as Record<string, unknown>;
    return (
        Array.isArray(pagina.datos) &&
        typeof pagina.total === 'number' &&
        typeof pagina.paginas === 'number'
    );
}

function valorFormulario(valor: unknown): string | number {
    return typeof valor === 'string' || typeof valor === 'number' ? valor : '';
}

function archivoFormulario(valor: unknown): File | null {
    return valor instanceof File ? valor : null;
}

// Texto opcional: vacío -> null. Así se puede BORRAR un dato ya guardado (el backend acepta null)
// y no se envía "" (que el backend rechaza en teléfono y correo).
function textoOpcional(valor: unknown): string | null {
    const texto = typeof valor === 'string' ? valor.trim() : '';
    return texto === '' ? null : texto;
}
export default function Catalogos({ tipo }: { tipo: Tipo }) {
    const nav = useNavigate();
    const cfg = configs[tipo],
        { usuario } = useAuth(),
        admin = usuario?.rol === 'administrador';
    const { confirmar, dialogo } = useConfirmacion();
    const { avisar } = useAvisos();
<<<<<<< HEAD
    const [datos, S] = useState<RegistroCatalogo[]>([]),
=======
    const [datos, S] = useState<any[]>([]),
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
        [categorias, C] = useState<Categoria[]>([]),
        [proveedores, P] = useState<Proveedor[]>([]),
        [busqueda, B] = useState(''),
        [cargando, L] = useState(true),
        [error, E] = useState(''),
        [modal, M] = useState(false),
        [edicion, ED] = useState<RegistroCatalogo | null>(null),
        [form, F] = useState<FormularioCatalogo>({}),
        [eliminados, EL] = useState(false),
        [guardando, G] = useState(false),
        [pagina, setPagina] = useState(1),
        [limite, setLimite] = useState(20),
        [total, setTotal] = useState(0),
        [paginas, setPaginas] = useState(0),
        [filtroCategoria, setFiltroCategoria] = useState(''),
        [filtroProveedor, setFiltroProveedor] = useState(''),
        [soloBajo, setSoloBajo] = useState(false),
        [previsualizacion, setPrevisualizacion] = useState('');
    useEffect(() => {
        if (tipo !== 'productos') return;
<<<<<<< HEAD
        const archivo = archivoFormulario(form.imagenArchivo);
=======
        const archivo = form.imagenArchivo as File | null | undefined;
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
        if (archivo) {
            const url = URL.createObjectURL(archivo);
            setPrevisualizacion(url);
            return () => URL.revokeObjectURL(url);
        }
<<<<<<< HEAD
        setPrevisualizacion(form.quitarImagen ? '' : edicion && esProducto(edicion) ? edicion.imagenUrl || '' : '');
=======
        setPrevisualizacion(form.quitarImagen ? '' : edicion?.imagenUrl || '');
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
    }, [tipo, form.imagenArchivo, form.quitarImagen, edicion]);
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
    const cargar = useCallback(async () => {
        // Una respuesta antigua no debe sobrescribir los resultados de una petición más reciente.
        const peticion = ++ultimaPeticion.current;
        L(true);
        E('');
        try {
            const respuesta =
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

            const datosRespuesta = obtenerDatos(respuesta);
            if (Array.isArray(datosRespuesta)) {
                S(datosRespuesta as RegistroCatalogo[]);
                setTotal(datosRespuesta.length);
                setPaginas(1);
            } else if (esPagina<RegistroCatalogo>(datosRespuesta)) {
                // Si la página quedó vacía, retrocedemos a la última página disponible.
                if (datosRespuesta.paginas > 0 && pagina > datosRespuesta.paginas) {
                    setPagina(datosRespuesta.paginas);
                    return;
                }
                S(datosRespuesta.datos);
                setTotal(datosRespuesta.total);
                setPaginas(datosRespuesta.paginas);
            } else {
                throw new Error('La API devolvió una respuesta de catálogo con un formato inesperado.');
            }
        } catch (e) {
            if (peticion === ultimaPeticion.current) E(mensajeError(e));
        } finally {
            if (peticion === ultimaPeticion.current) L(false);
        }
    }, [
        tipo,
        eliminados,
        pagina,
        limite,
        textoServidor,
        filtroCategoria,
        filtroProveedor,
        soloBajo,
    ]);

    useEffect(() => {
        void cargar();
        return () => {
            // Invalida la petición al desmontar o antes de iniciar una carga con otros filtros.
            ultimaPeticion.current += 1;
        };
    }, [cargar]);
    // Categorías y proveedores para los filtros y los formularios de producto
    useEffect(() => {
        if (tipo !== 'productos') return;
        void Promise.all([categoriasApi.listar(), proveedoresApi.listar()])
            .then(([a, b]) => {
                const categoriasData = obtenerDatos(a);
                const proveedoresData = obtenerDatos(b);
                C(Array.isArray(categoriasData) ? (categoriasData as Categoria[]) : []);
                P(Array.isArray(proveedoresData) ? (proveedoresData as Proveedor[]) : []);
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
                      imagenArchivo: null,
                      quitarImagen: false,
                  }
                : {},
        );
        M(true);
    }
    function editar(x: RegistroCatalogo) {
        ED(x);
        F(
<<<<<<< HEAD
            esProducto(x)
                ? {
                      ...x,
                      categoriaId: String(x.categoriaId),
                      proveedorId: String(x.proveedorId),
                      imagenArchivo: null,
                      quitarImagen: false,
                  }
=======
            tipo === 'productos'
                ? { ...x, categoriaId: String(x.categoriaId), proveedorId: String(x.proveedorId), imagenArchivo: null, quitarImagen: false }
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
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
            let productoId: number | undefined;
            if (edicion) {
                await cfg.api.editar(edicion.id, d);
                productoId = edicion.id;
            } else {
                const respuesta = await cfg.api.crear(d);
                if (tipo === 'productos') {
<<<<<<< HEAD
                    const datosCreados = obtenerDatos(respuesta);
                    if (
                        typeof datosCreados !== 'object' ||
                        datosCreados === null ||
                        !('id' in datosCreados) ||
                        typeof datosCreados.id !== 'number'
                    ) {
                        throw new Error('La API no devolvió el identificador del producto creado.');
                    }
                    productoId = datosCreados.id;
                    // Si falla la subida, el siguiente intento editará el producto ya creado.
                    ED(datosCreados as Producto);
=======
                    productoId = respuesta.data.id as number;
                    // Si falla la subida, el siguiente intento editará el producto ya creado.
                    ED(respuesta.data);
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                }
            }
            if (tipo === 'productos' && productoId) {
                if (form.imagenArchivo instanceof File) {
                    await productosApi.subirImagen(productoId, form.imagenArchivo);
<<<<<<< HEAD
                } else if (form.quitarImagen && edicion && esProducto(edicion) && edicion.imagenUrl) {
=======
                } else if (form.quitarImagen && edicion?.imagenUrl) {
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                    await productosApi.quitarImagen(productoId);
                }
            }
            avisar('exito', `${form.nombre} ${edicion ? 'se actualizó' : 'se creó'} correctamente.`);
            M(false);
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        } finally {
            G(false);
        }
    }
<<<<<<< HEAD
    async function eliminar(x: RegistroCatalogo) {
=======
    async function eliminar(x: any) {
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
        if (!(await confirmar(`¿Deseas eliminar ${x.nombre}? El registro se conservará en la papelera.`))) return;
        try {
            await cfg.api.eliminar(x.id);
            avisar('exito', `${x.nombre} se eliminó correctamente.`);
            await cargar();
        } catch (e) {
            E(mensajeError(e));
        }
    }
    async function restaurar(x: RegistroCatalogo) {
        try {
            await cfg.api.restaurar(x.id);
            avisar('exito', `${x.nombre} se restauró correctamente.`);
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
                                              'Imagen',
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
                                        {esProducto(x) ? (
                                            <>
                                                <td>
                                                    {x.imagenUrl ? (
                                                        <img src={x.imagenUrl} alt={`Imagen de ${x.nombre}`} loading="lazy" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8 }} />
                                                    ) : (
                                                        <span className="texto-secundario">—</span>
                                                    )}
                                                </td>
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
                                                <td>{(x as Categoria).descripcion || '—'}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td>
                                                    <strong>{x.nombre}</strong>
                                                </td>
                                                <td>{(x as Proveedor).contacto || '—'}</td>
                                                <td>{(x as Proveedor).telefono || '—'}</td>
                                                <td>{(x as Proveedor).correo || '—'}</td>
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
                                                        {tipo === 'productos' && (
                                                            <button
                                                                className="accion-btn verde"
                                                                onClick={() => nav(`/movimientos?producto=${x.id}`)}
                                                                title="Registrar movimiento"
                                                                aria-label={`Registrar movimiento de ${x.nombre}`}
                                                            >
                                                                <ArrowLeftRight size={16} />
                                                            </button>
                                                        )}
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
                            {campos.map(([k, label, kind, req]) => (
                                <label key={k}>
                                    {label}
                                    {kind === 'categoria' || kind === 'proveedor' ? (
                                        <select
                                            value={valorFormulario(form[k])}
                                            onChange={(e) => F({ ...form, [k]: e.target.value })}
                                            required={req}
                                        >
                                            <option value="">Seleccionar...</option>
                                            {(kind === 'categoria' ? categorias : proveedores).map((opcion) => (
                                                <option key={opcion.id} value={opcion.id}>
                                                    {opcion.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    ) : kind === 'unidad' ? (
                                        <select
                                            value={valorFormulario(form[k]) || 'unidad'}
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
                                            value={valorFormulario(form[k])}
                                            onChange={(e) => F({ ...form, [k]: e.target.value })}
                                            required={req}
                                            min={kind === 'number' ? 0 : undefined}
                                            step={kind === 'number' ? '0.01' : undefined}
                                        />
                                    )}
                                </label>
                            ))}
                        </div>
                        {tipo === 'productos' && (
                            <section className="campo-imagen-producto" aria-label="Imagen del producto">
                                <label htmlFor="imagen-producto">Imagen del producto</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                                    {previsualizacion ? (
                                        <img src={previsualizacion} alt="Vista previa del producto" style={{ width: 112, height: 112, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--borde, #ccc)' }} />
                                    ) : (
                                        <div style={{ width: 112, height: 112, display: 'grid', placeItems: 'center', border: '1px dashed var(--borde, #aaa)', borderRadius: 10 }}>
                                            <ImagePlus size={28} aria-hidden="true" />
                                        </div>
                                    )}
                                    <div style={{ display: 'grid', gap: 8 }}>
                                        <input
                                            id="imagen-producto"
<<<<<<< HEAD
                                            key={archivoFormulario(form.imagenArchivo)?.name || 'sin-imagen'}
=======
                                            key={form.imagenArchivo?.name || 'sin-imagen'}
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={(evento) => {
                                                const archivo = evento.target.files?.[0] || null;
                                                if (archivo && archivo.size > 5 * 1024 * 1024) {
                                                    E('La imagen no puede superar los 5 MB.');
                                                    evento.target.value = '';
                                                    return;
                                                }
                                                F({ ...form, imagenArchivo: archivo, quitarImagen: false });
                                                E('');
                                            }}
                                        />
                                        <small>JPG, PNG o WEBP. Tamaño máximo: 5 MB.</small>
<<<<<<< HEAD
                                        {(form.imagenArchivo || (edicion && esProducto(edicion) && edicion.imagenUrl && !form.quitarImagen)) && (
=======
                                        {(form.imagenArchivo || (edicion?.imagenUrl && !form.quitarImagen)) && (
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                                            <button
                                                type="button"
                                                className="btn btn-secundario"
                                                onClick={() => {
<<<<<<< HEAD
                                                    if (archivoFormulario(form.imagenArchivo)) {
=======
                                                    if (form.imagenArchivo) {
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                                                        F({ ...form, imagenArchivo: null });
                                                    } else {
                                                        F({ ...form, quitarImagen: true });
                                                    }
                                                }}
                                            >
                                                <X size={15} /> Quitar imagen
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}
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
            {dialogo}
        </>
    );
}
