import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, RefreshCw, Trash2, Unlock, UserPlus } from 'lucide-react';
import { adminApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Boton, Cargando, Encabezado, Vacio } from '../components/UI';
import Modal from '../components/Modal';
import MedidorPassword from '../components/MedidorPassword';
// El backend deja "bloqueadoHasta" con fecha aunque el bloqueo ya haya terminado
// (se limpia en el siguiente intento de ingreso). Solo está bloqueado si esa fecha es futura.
function bloqueadoVigente(u: { bloqueadoHasta?: string | null }): boolean {
    return !!u.bloqueadoHasta && new Date(u.bloqueadoHasta).getTime() > Date.now();
}
export function Usuarios() {
    const [datos, D] = useState<any[]>([]),
        [cargando, C] = useState(true),
        [error, E] = useState(''),
        [modal, M] = useState(false),
        [editando, ED] = useState<any>(null),
        [errorModal, setErrorModal] = useState(''),
        [guardando, setGuardando] = useState(false),
        [verEliminados, setVerEliminados] = useState(false),
        [form, F] = useState<any>({ nombre: '', correo: '', password: '', rol: 'vendedor' });
    async function cargar() {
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
    }
    useEffect(() => {
        void cargar();
    }, [verEliminados]);
    async function crear(e: FormEvent) {
        e.preventDefault();
        setErrorModal('');
        setGuardando(true);
        try {
            if (editando)
                await adminApi.editarUsuario(editando.id, {
                    nombre: form.nombre,
                    correo: form.correo,
                    rol: form.rol,
                });
            else await adminApi.crearUsuario(form);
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
    function editar(u: any) {
        setErrorModal('');
        ED(u);
        F({ nombre: u.nombre, correo: u.correo, rol: u.rol, password: '' });
        M(true);
    }
    async function accion(fn: () => Promise<any>) {
        try {
            await fn();
            await cargar();
        } catch (e) {
            E(mensajeError(e));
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
                                                            confirm(`¿Eliminar a ${u.nombre}?`) &&
                                                            void accion(() =>
                                                                adminApi.eliminarUsuario(u.id),
                                                            )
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
                                <input
                                    type="password"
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
                                onChange={(e) => F({ ...form, rol: e.target.value })}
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
        </>
    );
}
export function Bitacora() {
    const [datos, D] = useState<any[]>([]),
        [cargando, C] = useState(true),
        [error, E] = useState(''),
        [evento, V] = useState(''),
        [desde, SD] = useState(''),
        [hasta, SH] = useState('');
    async function cargar() {
        C(true);
        try {
            const r = await adminApi.bitacora({
                pagina: 1,
                limite: 100,
                ...(evento ? { evento } : {}),
                ...(desde ? { desde: `${desde}T00:00:00-04:00` } : {}),
                ...(hasta ? { hasta: `${hasta}T23:59:59-04:00` } : {}),
            });
            D(r.data.datos || []);
        } catch (e) {
            E(mensajeError(e));
        } finally {
            C(false);
        }
    }
    useEffect(() => {
        void cargar();
    }, []);
    return (
        <>
            <Encabezado
                titulo="Bitácora de accesos"
                descripcion="Registro de ingresos y salidas de los usuarios."
            />
            <div className="panel tabla-panel">
                <div className="filtros">
                    <label>
                        Evento
                        <select value={evento} onChange={(e) => V(e.target.value)}>
                            <option value="">Todos</option>
                            <option value="ingreso">Ingreso</option>
                            <option value="salida">Salida</option>
                        </select>
                    </label>
                    <label>
                        Desde
                        <input type="date" value={desde} onChange={(e) => SD(e.target.value)} />
                    </label>
                    <label>
                        Hasta
                        <input type="date" value={hasta} onChange={(e) => SH(e.target.value)} />
                    </label>
                    <Boton onClick={() => void cargar()}>Aplicar filtros</Boton>
                </div>
                {error && <div className="alerta error">{error}</div>}
                {cargando ? (
                    <Cargando />
                ) : datos.length === 0 ? (
                    <Vacio />
                ) : (
                    <div className="tabla-scroll">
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
            </div>
        </>
    );
}
