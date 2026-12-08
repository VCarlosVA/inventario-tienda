import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, RefreshCw, Trash2, Unlock, UserPlus } from 'lucide-react';
import { adminApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Boton, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import MedidorPassword from '../components/MedidorPassword';
import CampoPassword from '../components/CampoPassword';
import Paginacion from '../components/Paginacion';
import { useConfirmacion } from '../hooks/useConfirmacion';
import { useAvisos } from '../context/avisos';
<<<<<<< HEAD
import type { UsuarioAdministracion, RegistroBitacora, Usuario } from '../types';

type FormularioUsuario = { nombre: string; correo: string; password: string; rol: Usuario['rol'] };
=======
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
// El backend deja "bloqueadoHasta" con fecha aunque el bloqueo ya haya terminado
// (se limpia en el siguiente intento de ingreso). Solo está bloqueado si esa fecha es futura.
function bloqueadoVigente(u: { bloqueadoHasta?: string | null }): boolean {
    return !!u.bloqueadoHasta && new Date(u.bloqueadoHasta).getTime() > Date.now();
}
export function Usuarios() {
    const { confirmar, dialogo } = useConfirmacion();
    const { avisar } = useAvisos();
<<<<<<< HEAD
    const [datos, D] = useState<UsuarioAdministracion[]>([]),
=======
    const [datos, D] = useState<any[]>([]),
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
        [cargando, C] = useState(true),
        [error, E] = useState(''),
        [modal, M] = useState(false),
        [editando, ED] = useState<UsuarioAdministracion | null>(null),
        [errorModal, setErrorModal] = useState(''),
        [guardando, setGuardando] = useState(false),
        [verEliminados, setVerEliminados] = useState(false),
        [form, F] = useState<FormularioUsuario>({ nombre: '', correo: '', password: '', rol: 'vendedor' });
    const cargar = useCallback(async () => {
        C(true);
        try {
            const r = verEliminados
                ? await adminApi.usuariosEliminados()
                : await adminApi.usuarios();
            D(r.data);
        } catch (e) {
            E(mensajeError(e));
        } finally {
            C(false);
        }
    }, [verEliminados]);
    useEffect(() => {
        void cargar();
    }, [cargar]);
    async function crear(e: FormEvent) {
        e.preventDefault();
        setErrorModal('');
        setGuardando(true);
        try {
            if (editando) {
                await adminApi.editarUsuario(editando.id, {
                    nombre: form.nombre,
                    correo: form.correo,
                    rol: form.rol,
                });
                avisar('exito', `Los datos de ${form.nombre} se actualizaron correctamente.`);
            } else {
                await adminApi.crearUsuario(form);
                avisar('exito', `El usuario ${form.nombre} se creó correctamente.`);
            }
            M(false);
            ED(null);
            F({ nombre: '', correo: '', password: '', rol: 'vendedor' });
            await cargar();
        } catch (e) {
            // El error va dentro del modal: el aviso de la página queda tapado por la ventana
            setErrorModal(mensajeError(e));
        } finally {
            setGuardando(false);
        }
    }
    function editar(u: UsuarioAdministracion) {
        setErrorModal('');
        ED(u);
        F({ nombre: u.nombre, correo: u.correo, rol: u.rol, password: '' });
        M(true);
    }
<<<<<<< HEAD
    async function accion(fn: () => Promise<unknown>): Promise<boolean> {
=======
    async function accion(fn: () => Promise<any>): Promise<boolean> {
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
        try {
            await fn();
            await cargar();
            return true;
        } catch (e) {
            E(mensajeError(e));
            return false;
        }
    }
    return (
        <>
            <Encabezado
                titulo="Usuarios"
                descripcion="Administra las cuentas, roles y estado de acceso."
                accion={
                    <div className="acciones-encabezado">
                        <Boton kind="secundario" onClick={() => setVerEliminados((v) => !v)}>
                            {verEliminados ? 'Ver activos' : 'Ver eliminados'}
                        </Boton>
                        <Boton
                            onClick={() => {
                                setErrorModal('');
                                ED(null);
                                F({ nombre: '', correo: '', password: '', rol: 'vendedor' });
                                M(true);
                            }}
                        >
                            <UserPlus size={17} /> Nuevo usuario
                        </Boton>
                    </div>
                }
            />
            {error && <div className="alerta error">{error}</div>}
            <div className="panel tabla-panel">
                {cargando ? (
                    <Cargando />
                ) : datos.length === 0 ? (
                    <Vacio />
                ) : (
                    <div className="tabla-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Rol</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {datos.map((u) => (
                                    <tr key={u.id}>
                                        <td>
                                            <strong>{u.nombre}</strong>
                                        </td>
                                        <td>{u.correo}</td>
                                        <td>
                                            <span className="etiqueta neutral">{u.rol}</span>
                                        </td>
                                        <td>
                                            {u.eliminadoEn ? (
                                                <span className="etiqueta salida">Eliminado</span>
                                            ) : bloqueadoVigente(u) ? (
                                                <span className="etiqueta salida">Bloqueado</span>
                                            ) : (
                                                <span className="etiqueta entrada">Activo</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="acciones">
                                                {!u.eliminadoEn && (
                                                    <button
                                                        className="accion-btn"
                                                        title="Editar"
                                                        onClick={() => editar(u)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                )}
                                                {!u.eliminadoEn && bloqueadoVigente(u) && (
                                                    <button
                                                        className="accion-btn verde"
                                                        title="Desbloquear"
                                                        onClick={() =>
                                                            void accion(() =>
                                                                adminApi.desbloquear(u.id),
                                                            )
                                                        }
                                                    >
                                                        <Unlock size={16} />
                                                    </button>
                                                )}
                                                {u.eliminadoEn && (
                                                    <button
                                                        className="accion-btn verde"
                                                        title="Restaurar"
                                                        onClick={() =>
                                                            void accion(() =>
                                                                adminApi.restaurarUsuario(u.id),
                                                            )
                                                        }
                                                    >
                                                        <RefreshCw size={16} />
                                                    </button>
                                                )}
                                                {!u.eliminadoEn && (
                                                    <button
                                                        className="accion-btn rojo"
                                                        title="Eliminar"
                                                        onClick={() =>
                                                            void (async () => {
                                                                if (await confirmar(`¿Deseas eliminar al usuario ${u.nombre}?`)) {
                                                                    const eliminado = await accion(() => adminApi.eliminarUsuario(u.id));
                                                                    if (eliminado) avisar('exito', `El usuario ${u.nombre} se eliminó correctamente.`);
                                                                }
                                                            })()
                                                        }
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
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
                    titulo={editando ? 'Editar usuario' : 'Crear usuario'}
                    cerrar={() => M(false)}
                >
                    <form className="formulario modal-form" onSubmit={crear}>
                        <label>
                            Nombre
                            <input
                                value={form.nombre}
                                onChange={(e) => F({ ...form, nombre: e.target.value })}
                                minLength={2}
                                maxLength={80}
                                required
                            />
                        </label>
                        <label>
                            Correo
                            <input
                                type="email"
                                value={form.correo}
                                onChange={(e) => F({ ...form, correo: e.target.value })}
                                required
                            />
                        </label>
                        {!editando && (
                            <label>
                                Contraseña
                                <CampoPassword
                                    value={form.password}
                                    onChange={(e) => F({ ...form, password: e.target.value })}
                                    minLength={6}
                                    maxLength={72}
                                    autoComplete="new-password"
                                    required
                                />
                            </label>
                        )}
                        {!editando && <MedidorPassword password={form.password} />}
                        <label>
                            Rol
                            <select
                                value={form.rol}
                                onChange={(e) => F({ ...form, rol: e.target.value as Usuario['rol'] })}
                            >
                                <option value="vendedor">Vendedor</option>
                                <option value="administrador">Administrador</option>
                            </select>
                        </label>
                        {errorModal && <div className="alerta error">{errorModal}</div>}
                        <div className="modal-acciones">
                            <Boton kind="secundario" onClick={() => M(false)}>
                                Cancelar
                            </Boton>
                            <Boton type="submit" disabled={guardando}>
                                {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear usuario'}
                            </Boton>
                        </div>
                    </form>
                </Modal>
            )}
            {dialogo}
        </>
    );
}
export function Bitacora() {
    const [datos, setDatos] = useState<RegistroBitacora[]>([]);
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [evento, setEvento] = useState('');
    const [usuarioId, setUsuarioId] = useState('');
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [pagina, setPagina] = useState(1);
    const [limite, setLimite] = useState(20);
    const [total, setTotal] = useState(0);
    const [paginas, setPaginas] = useState(0);
    // Cada vez que cambia, se vuelve a pedir la bitácora (botón de actualizar)
    const [recarga, setRecarga] = useState(0);
    const ultimaPeticion = useRef(0);
    const rangoInvalido = desde !== '' && hasta !== '' && desde > hasta;
    const hayFiltros = evento !== '' || usuarioId !== '' || desde !== '' || hasta !== '';
    // Usuarios para el filtro (es una lista corta y sin paginar)
    useEffect(() => {
        adminApi
            .usuarios()
            .then((r) => setUsuarios(r.data))
            .catch(() => setUsuarios([]));
    }, []);
    // La bitácora se pide al servidor ya filtrada y paginada, nunca completa
    useEffect(() => {
        if (rangoInvalido) return;
        // Si se cambian los filtros rápido, una respuesta vieja no debe pisar a la nueva
        const peticion = ++ultimaPeticion.current;
        setCargando(true);
        setError('');
        adminApi
            .bitacora({
                pagina,
                limite,
                evento: evento || undefined,
                usuarioId: usuarioId || undefined,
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
                setError(mensajeError(e));
                setCargando(false);
            });
    }, [pagina, limite, evento, usuarioId, desde, hasta, rangoInvalido, recarga]);
    function limpiarFiltros() {
        setEvento('');
        setUsuarioId('');
        setDesde('');
        setHasta('');
        setPagina(1);
    }
    return (
        <>
            <Encabezado
                titulo="Bitácora de accesos"
                descripcion="Registro de ingresos y salidas de los usuarios."
            />
            <div className="panel tabla-panel">
                <div className="tabla-toolbar">
                    <strong>Historial de accesos</strong>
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
                    <label>
                        Evento
                        <select
                            value={evento}
                            onChange={(e) => {
                                setEvento(e.target.value);
                                setPagina(1);
                            }}
                        >
                            <option value="">Todos</option>
                            <option value="ingreso">Ingreso</option>
                            <option value="salida">Salida</option>
                        </select>
                    </label>
                    <label>
                        Usuario
                        <select
                            value={usuarioId}
                            onChange={(e) => {
                                setUsuarioId(e.target.value);
                                setPagina(1);
                            }}
                        >
                            <option value="">Todos</option>
                            {usuarios.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.nombre}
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
                {error && <div className="alerta error">{error}</div>}
                {cargando && datos.length === 0 ? (
                    <Cargando />
                ) : datos.length === 0 ? (
                    <Vacio
                        texto={
                            hayFiltros
                                ? 'No hay accesos con esos filtros.'
                                : 'Todavía no hay accesos registrados.'
                        }
                    />
                ) : (
                    <div className={`tabla-scroll ${cargando ? 'tabla-actualizando' : ''}`}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Usuario</th>
                                    <th>Evento</th>
                                    <th>IP</th>
                                    <th>Navegador</th>
                                    <th>Fecha y hora</th>
                                </tr>
                            </thead>
                            <tbody>
                                {datos.map((x) => (
                                    <tr key={x.id}>
                                        <td>{x.correo}</td>
                                        <td>
                                            <span
                                                className={`etiqueta ${x.evento === 'ingreso' ? 'entrada' : 'salida'}`}
                                            >
                                                {x.evento}
                                            </span>
                                        </td>
                                        <td>{x.ip}</td>
                                        <td>{x.navegador}</td>
                                        <td>{new Date(x.creadoEn).toLocaleString('es-BO')}</td>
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
        </>
    );
}
