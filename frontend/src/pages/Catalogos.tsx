import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { categoriasApi, proveedoresApi, productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { useAuth } from '../context/AuthContext';
import type { Categoria, Proveedor, Producto } from '../types';
import { Boton, Buscador, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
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
        [guardando, G] = useState(false);
    async function cargar() {
        L(true);
        E('');
        try {
            const r =
                tipo === 'productos'
                    ? eliminados
                        ? await productosApi.eliminados()
                        : await productosApi.listar({ pagina: 1, limite: 100, buscar: busqueda })
                    : tipo === 'categorias'
                      ? eliminados
                          ? await categoriasApi.eliminadas()
                          : await categoriasApi.listar()
                      : eliminados
                        ? await proveedoresApi.eliminados()
                        : await proveedoresApi.listar();
            const d = r.data;
            S(Array.isArray(d) ? d : d.datos || []);
            if (tipo === 'productos') {
                const [a, b] = await Promise.all([categoriasApi.listar(), proveedoresApi.listar()]);
                C(a.data);
                P(b.data);
            }
        } catch (e) {
            E(mensajeError(e));
        } finally {
            L(false);
        }
    }
    useEffect(() => {
        void cargar();
    }, [tipo, eliminados]);
    const filtrados = useMemo(
        () => datos.filter((x) => JSON.stringify(x).toLowerCase().includes(busqueda.toLowerCase())),
        [datos, busqueda],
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
                        onChange={B}
                        placeholder="Buscar en el catálogo..."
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
                {cargando ? (
                    <Cargando />
                ) : filtrados.length === 0 ? (
                    <Vacio />
                ) : (
                    <div className="tabla-scroll">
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
