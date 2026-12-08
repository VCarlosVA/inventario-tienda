import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
    Activity,
    Boxes,
    ClipboardList,
    FileText,
    Folder,
    LayoutDashboard,
    LogOut,
    Menu as MenuIcon,
    Moon,
    Package,
    PanelLeftClose,
    PanelLeftOpen,
    ShoppingBasket,
    Sun,
    Truck,
    Users,
    X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTema } from '../context/ThemeContext';
const enlaces = [
    { to: '/', label: 'Panel principal', icon: LayoutDashboard },
    { to: '/productos', label: 'Productos', icon: Package },
    { to: '/categorias', label: 'Categorías', icon: Folder },
    { to: '/proveedores', label: 'Proveedores', icon: Truck },
    { to: '/movimientos', label: 'Movimientos', icon: Activity },
    { to: '/ventas', label: 'Ventas', icon: ShoppingBasket },
    { to: '/reportes', label: 'Reportes', icon: FileText },
];
export default function Layout() {
    const { usuario, cerrar } = useAuth();
    const { tema, alternar } = useTema();
    const [abierto, setAbierto] = useState(false);
    const [compacto, setCompacto] = useState(false);
    const loc = useLocation();
    const titulo =
        enlaces.find((e) => e.to === loc.pathname)?.label ||
        (loc.pathname === '/usuarios' ? 'Usuarios' : 'Bitácora');
    return (
        <div className={`app-shell ${compacto ? 'compacto' : ''}`}>
            <aside className={`sidebar ${abierto ? 'sidebar-abierta' : ''}`}>
                <div className="marca">
                    <div className="marca-icono">
                        <Boxes size={22} />
                    </div>
                    <div className="marca-texto">
                        <strong>CV-INFORMATICA</strong>
                        <small>CONTROL DE INVENTARIO</small>
                    </div>
                    <button className="icon-btn movil-cerrar" onClick={() => setAbierto(false)}>
                        <X />
                    </button>
                </div>
                <div className="nav-caption">MENÚ PRINCIPAL</div>
                <nav>
                    {enlaces.map((e) => (
                        <NavLink
                            key={e.to}
                            to={e.to}
                            end={e.to === '/'}
                            onClick={() => setAbierto(false)}
                            className={({ isActive }) => `nav-link ${isActive ? 'activo' : ''}`}
                        >
                            <e.icon size={19} />
                            <span>{e.label}</span>
                        </NavLink>
                    ))}
                    {usuario?.rol === 'administrador' && (
                        <>
                            <div className="nav-caption admin-caption">ADMINISTRACIÓN</div>
                            <NavLink
                                to="/usuarios"
                                onClick={() => setAbierto(false)}
                                className={({ isActive }) => `nav-link ${isActive ? 'activo' : ''}`}
                            >
                                <Users size={19} />
                                <span>Usuarios</span>
                            </NavLink>
                            <NavLink
                                to="/bitacora"
                                onClick={() => setAbierto(false)}
                                className={({ isActive }) => `nav-link ${isActive ? 'activo' : ''}`}
                            >
                                <ClipboardList size={19} />
                                <span>Bitácora</span>
                            </NavLink>
                        </>
                    )}
                </nav>
                <div className="sidebar-pie">
                    <div className="sistema-punto" />
                    Sistema operativo <span>v1.0</span>
                </div>
            </aside>
            {abierto && <div className="overlay" onClick={() => setAbierto(false)} />}
            <main className="contenido">
                <header className="topbar">
                    <div className="topbar-izq">
                        <button className="icon-btn movil-menu" onClick={() => setAbierto(true)}>
                            <MenuIcon />
                        </button>
                        <button
                            className="icon-btn desktop-collapse"
                            onClick={() => setCompacto((v) => !v)}
                            title="Contraer menú"
                        >
                            {compacto ? <PanelLeftOpen /> : <PanelLeftClose />}
                        </button>
                        <div>
                            <div className="breadcrumb">
                                INVENTARIO <span>/</span> {titulo.toUpperCase()}
                            </div>
                            <h1>{titulo}</h1>
                        </div>
                    </div>
                    <div className="topbar-der">
                        <button
                            className="icon-btn theme-toggle"
                            onClick={alternar}
                            title={tema === 'claro' ? 'Activar modo nocturno' : 'Activar vista de día'}
                            aria-label={tema === 'claro' ? 'Activar modo nocturno' : 'Activar vista de día'}
                        >
                            {tema === 'claro' ? <Moon size={19} /> : <Sun size={19} />}
                        </button>
                        <div className="usuario-top">
                            <div className="avatar">
                                {usuario?.nombre?.slice(0, 1).toUpperCase()}
                            </div>
                            <div className="usuario-datos">
                                <strong>{usuario?.nombre}</strong>
                                <small>{usuario?.rol}</small>
                            </div>
                        </div>
                        <button
                            className="icon-btn salir"
                            onClick={() => void cerrar()}
                            title="Cerrar sesión"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>
                <section className="pagina">
                    <Outlet />
                </section>
                <footer className="footer">
                    © {new Date().getFullYear()} CV Informática · Sistema de Control de Inventario
                </footer>
            </main>
        </div>
    );
}
