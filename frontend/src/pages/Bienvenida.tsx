import { Link, Navigate } from 'react-router-dom';
import {
    ArrowRight, BarChart3, Boxes, FileText, Package, ShieldCheck, ShoppingBasket, Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const funciones = [
    { Icono: Package, titulo: 'Productos', texto: 'Organiza tu catálogo, precios, imágenes y existencias.' },
    { Icono: Boxes, titulo: 'Inventario', texto: 'Controla entradas, salidas y niveles mínimos de stock.' },
    { Icono: ShoppingBasket, titulo: 'Ventas', texto: 'Registra ventas, descuenta existencias y genera comprobantes.' },
    { Icono: BarChart3, titulo: 'Estadísticas', texto: 'Consulta indicadores y gráficos para conocer el negocio.' },
    { Icono: FileText, titulo: 'Reportes', texto: 'Genera documentos PDF de inventario y movimientos.' },
    { Icono: ShieldCheck, titulo: 'Acceso seguro', texto: 'Cuentas con roles y permisos para cada usuario.' },
];

export default function Bienvenida() {
    const { usuario, cargando } = useAuth();
    if (cargando) return <div className="pantalla-carga">Preparando TiendaManager...</div>;
    if (usuario) return <Navigate to="/panel" replace />;

    return (
        <main className="bienvenida">
            <header className="bienvenida-nav">
                <Link className="bienvenida-marca" to="/">
                    <span className="bienvenida-logo"><Store size={23} /></span>
                    <span><strong>TiendaManager</strong><small>GESTIÓN SIMPLE, CONTROL TOTAL</small></span>
                </Link>
                <Link className="btn btn-primario bienvenida-login" to="/login">
                    Iniciar sesión <ArrowRight size={17} />
                </Link>
            </header>

            <section className="bienvenida-hero">
                <div className="bienvenida-copy">
                    <span className="bienvenida-etiqueta"><span /> SISTEMA DE GESTIÓN COMERCIAL</span>
                    <h1>Tu negocio en orden.<br /><em>Todo bajo control.</em></h1>
                    <p className="bienvenida-descripcion">
                        Bienvenido a <strong>Tiendita Vicky</strong>. Con TiendaManager puedes
                        administrar tus productos, controlar el inventario y llevar el registro
                        de tus ventas desde un solo lugar.
                    </p>
                    <div className="bienvenida-acciones">
                        <Link className="btn btn-primario bienvenida-cta" to="/login">
                            Entrar al sistema <ArrowRight size={18} />
                        </Link>
                        <a className="bienvenida-secundario" href="#funciones">Conocer funcionalidades</a>
                    </div>
                    <div className="bienvenida-confianza"><ShieldCheck size={17} /> Acceso privado para el personal autorizado</div>
                </div>
                <div className="bienvenida-visual" aria-label="Ilustración de gestión de tienda">
                    <div className="visual-orbita orbita-uno" />
                    <div className="visual-orbita orbita-dos" />
                    <div className="visual-tarjeta visual-tarjeta-principal">
                        <div className="visual-cabecera"><span className="visual-punto" /> RESUMEN DEL NEGOCIO <span className="visual-mas">•••</span></div>
                        <div className="visual-saludo">Todo marcha bien <span>✦</span></div>
                        <div className="visual-grafico"><div className="visual-barras"><i /><i /><i /><i /><i /><i /><i /></div><div className="visual-linea" /></div>
                        <div className="visual-pie"><span><b /> Inventario organizado</span><span>En un solo lugar</span></div>
                    </div>
                    <div className="visual-flotante flotante-stock"><span className="flotante-icono"><Package size={18} /></span><span><strong>Productos</strong><small>Catálogo centralizado</small></span><b>✓</b></div>
                    <div className="visual-flotante flotante-ventas"><span className="flotante-icono"><ShoppingBasket size={18} /></span><span><strong>Ventas</strong><small>Registro sencillo</small></span><b>↗</b></div>
                    <div className="visual-decoracion">✳</div>
                </div>
            </section>

            <section className="bienvenida-funciones" id="funciones">
                <div className="bienvenida-seccion-titulo">
                    <span>HERRAMIENTAS PARA TU DÍA A DÍA</span>
                    <h2>Todo lo que necesitas para gestionar tu tienda</h2>
                    <p>Funciones prácticas para mantener la información organizada y tomar mejores decisiones.</p>
                </div>
                <div className="bienvenida-grid">
                    {funciones.map(({ Icono, titulo, texto }) => (
                        <article className="bienvenida-funcion" key={titulo}>
                            <span className="funcion-icono"><Icono size={21} /></span>
                            <h3>{titulo}</h3><p>{texto}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="bienvenida-cierre">
                <div><span>TIENDITA VICKY · TIENDAMANAGER</span><h2>Una forma más sencilla de llevar tu negocio.</h2></div>
                <Link className="btn btn-primario" to="/login">Acceder al sistema <ArrowRight size={17} /></Link>
            </section>
            <footer className="bienvenida-footer"><span>© {new Date().getFullYear()} TiendaManager</span><span>Hecho para Tiendita Vicky</span></footer>
        </main>
    );
}
