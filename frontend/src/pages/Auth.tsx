import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Boxes, RefreshCw, ShieldCheck } from 'lucide-react';
import { authApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { useAuth } from '../context/AuthContext';
import MedidorPassword from '../components/MedidorPassword';
import type { Captcha, Sesion } from '../types';
function Marco({ children, titulo, sub }: { children: ReactNode; titulo: string; sub: string }) {
    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="marca-icono">
                        <Boxes />
                    </div>
                    <strong>CV INVENTARIO</strong>
                </div>
                <h1>{titulo}</h1>
                <p className="auth-sub">{sub}</p>
                {children}
                <div className="auth-pie">
                    <ShieldCheck size={15} /> Acceso seguro · CV Informática
                </div>
            </div>
        </div>
    );
}
// 300 segundos -> "05:00"
function formatearEspera(segundos: number): string {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return `${String(minutos).padStart(2, '0')}:${String(resto).padStart(2, '0')}`;
}
interface RespuestaLogin {
    status?: number;
    data?: { segundosRestantes?: number };
}
export function Login() {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [captchaTexto, setCaptchaTexto] = useState('');
    const [captcha, setCaptcha] = useState<Captcha | null>(null);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);
    // Segundos que faltan para poder intentar de nuevo (cuenta bloqueada)
    const [espera, setEspera] = useState(0);
    const esperaAnterior = useRef(0);
    const { iniciar } = useAuth();
    const nav = useNavigate();
    const cargarCaptcha = useCallback(async () => {
        try {
            const r = await authApi.captcha();
            setCaptcha(r.data as Captcha);
            setCaptchaTexto('');
        } catch (e) {
            setError(mensajeError(e));
        }
    }, []);
    useEffect(() => {
        void cargarCaptcha();
    }, [cargarCaptcha]);
    // Cuenta regresiva: baja de a un segundo
    useEffect(() => {
        if (espera <= 0) return;
        const t = setTimeout(() => setEspera((v) => v - 1), 1000);
        return () => clearTimeout(t);
    }, [espera]);
    // Al terminar el bloqueo se pide un CAPTCHA nuevo (el anterior ya venció)
    useEffect(() => {
        if (esperaAnterior.current > 0 && espera === 0) void cargarCaptcha();
        esperaAnterior.current = espera;
    }, [espera, cargarCaptcha]);
    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError('');
        setCargando(true);
        try {
            const r = await authApi.login({
                correo,
                password,
                captchaId: captcha?.captchaId,
                captchaTexto,
            });
            iniciar(r.data as Sesion);
            nav('/');
        } catch (err) {
            const respuesta = (err as { response?: RespuestaLogin }).response;
            const segundos = respuesta?.data?.segundosRestantes;
            if (respuesta?.status === 423 && typeof segundos === 'number') {
                // El backend indica cuántos segundos faltan: se usa ese dato, no el texto del mensaje
                setEspera(segundos);
            } else {
                setError(mensajeError(err));
            }
            await cargarCaptcha();
        } finally {
            setCargando(false);
        }
    }
    return (
        <Marco titulo="Bienvenido" sub="Ingresa tus credenciales para acceder al sistema.">
            <form onSubmit={enviar} className="formulario">
                <label>
                    Correo electrónico
                    <input
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                        autoComplete="username"
                    />
                </label>
                <label>
                    Contraseña
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </label>
                <div className="captcha-box">
                    <div className="captcha-titulo">Verificación de seguridad</div>
                    {captcha && <img src={captcha.imagen} alt="Código de verificación" />}
                    <button type="button" className="btn btn-texto" onClick={() => void cargarCaptcha()}>
                        <RefreshCw size={15} /> Cambiar código
                    </button>
                    <input
                        value={captchaTexto}
                        onChange={(e) => setCaptchaTexto(e.target.value)}
                        placeholder="Escribe el código de la imagen"
                        autoComplete="off"
                        maxLength={10}
                        required
                    />
                </div>
                {error && <div className="alerta error">{error}</div>}
                {espera > 0 && (
                    <div className="alerta aviso" role="status">
                        Cuenta bloqueada por demasiados intentos fallidos. Podrás intentar de nuevo
                        en <strong>{formatearEspera(espera)}</strong>.
                    </div>
                )}
                <button className="btn btn-primario btn-ancho" disabled={cargando || espera > 0}>
                    {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                </button>
            </form>
            <div className="auth-links">
                <Link to="/olvide-password">¿Olvidaste tu contraseña?</Link>
                <span>
                    ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
                </span>
            </div>
        </Marco>
    );
}
export function Registro() {
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [enviando, setEnviando] = useState(false);
    const nav = useNavigate();
    const noCoinciden = confirmacion !== '' && confirmacion !== password;
    // Tras registrarse, pasa sola a la pantalla de ingreso
    useEffect(() => {
        if (!exito) return;
        const t = setTimeout(() => nav('/login'), 2200);
        return () => clearTimeout(t);
    }, [exito, nav]);
    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError('');
        setExito('');
        if (password !== confirmacion) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setEnviando(true);
        try {
            const r = await authApi.registro({ nombre, correo, password });
            setExito(`${r.data.mensaje}. Nivel de contraseña: ${r.data.nivelPassword}.`);
        } catch (err) {
            setError(mensajeError(err));
        } finally {
            setEnviando(false);
        }
    }
    return (
        <Marco titulo="Crear cuenta" sub="Registra una cuenta de vendedor para comenzar.">
            <form className="formulario" onSubmit={enviar}>
                <label>
                    Nombre completo
                    <input
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        minLength={2}
                        maxLength={80}
                        required
                    />
                </label>
                <label>
                    Correo electrónico
                    <input
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                    />
                </label>
                <label>
                    Contraseña
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        maxLength={72}
                        autoComplete="new-password"
                        required
                    />
                </label>
                <MedidorPassword password={password} />
                <label>
                    Confirmar contraseña
                    <input
                        type="password"
                        value={confirmacion}
                        onChange={(e) => setConfirmacion(e.target.value)}
                        maxLength={72}
                        autoComplete="new-password"
                        aria-invalid={noCoinciden}
                        required
                    />
                    {noCoinciden && <span className="texto-error">Las contraseñas no coinciden.</span>}
                </label>
                {error && <div className="alerta error">{error}</div>}
                {exito && <div className="alerta exito">{exito}</div>}
                <button className="btn btn-primario btn-ancho" disabled={enviando || !!exito}>
                    {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>
            </form>
            <div className="auth-links">
                <span>
                    ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                </span>
            </div>
        </Marco>
    );
}
export function Olvide() {
    const [correo, S] = useState(''),
        [mensaje, M] = useState(''),
        [error, E] = useState('');
    async function enviar(e: FormEvent) {
        e.preventDefault();
        try {
            const r = await authApi.olvidar(correo);
            M(r.data.mensaje || 'Si el correo existe, recibirás instrucciones.');
        } catch (e) {
            E(mensajeError(e));
        }
    }
    return (
        <Marco
            titulo="Recuperar contraseña"
            sub="Te enviaremos instrucciones al correo registrado."
        >
            <form className="formulario" onSubmit={enviar}>
                <label>
                    Correo electrónico
                    <input
                        type="email"
                        value={correo}
                        onChange={(e) => S(e.target.value)}
                        required
                    />
                </label>
                {mensaje && <div className="alerta exito">{mensaje}</div>}
                {error && <div className="alerta error">{error}</div>}
                <button className="btn btn-primario btn-ancho">Solicitar recuperación</button>
            </form>
            <div className="auth-links">
                <Link to="/login">Volver al inicio de sesión</Link>
            </div>
        </Marco>
    );
}
export function Restablecer() {
    const [params] = useSearchParams();
    const token = params.get('token') ?? '';
    const nav = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const noCoinciden = confirmacion !== '' && confirmacion !== password;
    // Con la contraseña cambiada, pasa sola a la pantalla de ingreso
    useEffect(() => {
        if (!mensaje) return;
        const t = setTimeout(() => nav('/login'), 2500);
        return () => clearTimeout(t);
    }, [mensaje, nav]);
    if (!token) {
        return (
            <Marco titulo="Enlace no válido" sub="El enlace de recuperación está incompleto.">
                <div className="alerta error">
                    Abre el enlace completo que llegó a tu correo, o solicita uno nuevo.
                </div>
                <div className="auth-links">
                    <Link to="/olvide-password">Solicitar un enlace nuevo</Link>
                    <Link to="/login">Volver al inicio de sesión</Link>
                </div>
            </Marco>
        );
    }
    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError('');
        if (password !== confirmacion) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setEnviando(true);
        try {
            const r = await authApi.restablecer(token, password);
            setMensaje(r.data.mensaje || 'Contraseña actualizada.');
        } catch (err) {
            setError(mensajeError(err));
        } finally {
            setEnviando(false);
        }
    }
    return (
        <Marco titulo="Nueva contraseña" sub="Establece una contraseña nueva para tu cuenta.">
            <form className="formulario" onSubmit={enviar}>
                <label>
                    Nueva contraseña
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        maxLength={72}
                        autoComplete="new-password"
                        required
                    />
                </label>
                <MedidorPassword password={password} />
                <label>
                    Confirmar contraseña
                    <input
                        type="password"
                        value={confirmacion}
                        onChange={(e) => setConfirmacion(e.target.value)}
                        maxLength={72}
                        autoComplete="new-password"
                        aria-invalid={noCoinciden}
                        required
                    />
                    {noCoinciden && <span className="texto-error">Las contraseñas no coinciden.</span>}
                </label>
                {mensaje && (
                    <div className="alerta exito">
                        {mensaje} Te llevamos al inicio de sesión...
                    </div>
                )}
                {error && <div className="alerta error">{error}</div>}
                <button className="btn btn-primario btn-ancho" disabled={enviando || !!mensaje}>
                    {enviando ? 'Guardando...' : 'Cambiar contraseña'}
                </button>
            </form>
            <div className="auth-links">
                <Link to="/login">Volver al inicio</Link>
            </div>
        </Marco>
    );
}
