import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Boxes, ChartColumnIncreasing, Wallet, TrendingUp } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { estadisticasApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Cargando, Encabezado } from '../components/UI';
import { useTema } from '../context/ThemeContext';
import type { Resumen } from '../types';

interface ProductoVendido {
    productoId: number;
    codigo: string;
    nombre: string;
    unidades: number;
    ingresos: number;
}
interface ProductoStock {
    productoId: number;
    codigo: string;
    nombre: string;
    stock: number;
    stockMinimo: number;
    unidad: string;
}
interface MovimientoDia {
    fecha: string;
    entradas: number;
    salidas: number;
}
interface VentaCategoria {
    categoriaId: number;
    categoria: string;
    unidades: number;
    ingresos: number;
}

const COLORES_CATEGORIA = ['#3986c8', '#27965b', '#d9952e', '#9872d6', '#168f89'];
const bs = (v: number) =>
    new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        maximumFractionDigits: 2,
    }).format(v);
function fechaLocal(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}
function MensajeGraficoVacio() {
    return <div className="grafico-vacio">No hay datos para el período seleccionado.</div>;
}

export default function Dashboard() {
    const { tema } = useTema();
    const [periodo, setPeriodo] = useState(30);
    const [resumen, setResumen] = useState<Resumen | null>(null);
    const [vendidos, setVendidos] = useState<ProductoVendido[]>([]);
    const [stock, setStock] = useState<ProductoStock[]>([]);
    const [dias, setDias] = useState<MovimientoDia[]>([]);
    const [categorias, setCategorias] = useState<VentaCategoria[]>([]);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);
    const colores = useMemo(
        () => ({
            texto: tema === 'oscuro' ? '#d6e0ec' : '#526174',
            rejilla: tema === 'oscuro' ? '#39485c' : '#e2e8f0',
            fondoTooltip: tema === 'oscuro' ? '#1b2636' : '#ffffff',
            bordeTooltip: tema === 'oscuro' ? '#475569' : '#dbe2ea',
        }),
        [tema],
    );

    useEffect(() => {
        const hoy = new Date();
        const desde = new Date(hoy);
        desde.setDate(desde.getDate() - (periodo - 1));
        const rango = { desde: fechaLocal(desde), hasta: fechaLocal(hoy) };
        let vigente = true;
        setCargando(true);
        setError('');
        Promise.all([
            estadisticasApi.resumen(),
            estadisticasApi.masVendidos(rango),
            estadisticasApi.stock(),
            estadisticasApi.porDia(rango),
            estadisticasApi.porCategoria(rango),
        ])
            .then(([respuestaResumen, respuestaVendidos, respuestaStock, respuestaDias, respuestaCategorias]) => {
                if (!vigente) return;
                setResumen(respuestaResumen.data as Resumen);
                setVendidos((respuestaVendidos.data.datos || []) as ProductoVendido[]);
                setStock((respuestaStock.data.datos || []) as ProductoStock[]);
                setDias((respuestaDias.data.datos || []) as MovimientoDia[]);
                setCategorias((respuestaCategorias.data.datos || []) as VentaCategoria[]);
            })
            .catch((errorPeticion) => {
                if (vigente) setError(mensajeError(errorPeticion));
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });
        return () => {
            vigente = false;
        };
    }, [periodo]);

    if (cargando) return <Cargando />;
    if (error) return <div className="alerta error" role="alert">{error}</div>;
    const inventario = resumen?.inventario;
    const cards = [
        { titulo: 'Productos registrados', valor: inventario?.totalProductos ?? 0, Icono: Boxes },
        { titulo: 'Unidades en stock', valor: inventario?.unidadesEnStock ?? 0, Icono: ChartColumnIncreasing },
        { titulo: 'Productos con stock bajo', valor: inventario?.productosStockBajo ?? 0, Icono: AlertTriangle },
        { titulo: 'Ventas del mes', valor: bs(resumen?.ventasMes.ingresos || 0), Icono: TrendingUp },
    ];
    const tooltipStyle = {
        backgroundColor: colores.fondoTooltip,
        border: `1px solid ${colores.bordeTooltip}`,
        borderRadius: 8,
        color: colores.texto,
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-intro">
                <div>
                    <span className="dashboard-kicker">CV-INFORMATICA · CENTRO DE CONTROL</span>
                    <h2>Resumen de tu negocio</h2>
                    <p>Consulta el estado del inventario y el rendimiento de tus ventas.</p>
                </div>
                <div className="dashboard-live"><span /> Datos del sistema</div>
            </div>
            <Encabezado
                titulo="Resumen general"
                descripcion="Indicadores principales del inventario y actividad comercial."
                accion={
                    <label className="selector-periodo">
                        Período de gráficos
                        <select value={periodo} onChange={(evento) => setPeriodo(Number(evento.target.value))}>
                            <option value={7}>Últimos 7 días</option>
                            <option value={30}>Últimos 30 días</option>
                            <option value={90}>Últimos 90 días</option>
                        </select>
                    </label>
                }
            />
<<<<<<< HEAD
            <div className="metricas dashboard-metricas">
                {cards.map(({ titulo, valor, Icono }, indice) => (
                    <div className={`metrica metrica-destacada metrica-${indice}`} key={titulo}>
=======
            <div className="metricas">
                {cards.map(({ titulo, valor, Icono }, indice) => (
                    <div className="metrica" key={titulo}>
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                        <div className={`metrica-icono m${indice}`}><Icono size={20} /></div>
                        <div><span>{titulo}</span><strong>{valor}</strong></div>
                    </div>
                ))}
            </div>
<<<<<<< HEAD
            <div className="metricas metricas-secundarias dashboard-metricas-secundarias">
=======
            <div className="metricas metricas-secundarias">
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                <div className="metrica"><div className="metrica-icono m4"><Wallet /></div><div><span>Valor de inventario (compra)</span><strong>{bs(inventario?.valorInventarioCompra || 0)}</strong></div></div>
                <div className="metrica"><div className="metrica-icono m1"><Wallet /></div><div><span>Valor de inventario (venta)</span><strong>{bs(inventario?.valorInventarioVenta || 0)}</strong></div></div>
                <div className="metrica"><div className="metrica-icono m2"><AlertTriangle /></div><div><span>Productos sin stock</span><strong>{inventario?.productosSinStock ?? 0}</strong></div></div>
            </div>
            <div className="graficos-grid">
<<<<<<< HEAD
                <div className="panel grafico dashboard-panel">
                    <h3>Productos más vendidos</h3><p>Unidades vendidas en el período seleccionado</p>
                    {vendidos.length === 0 ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={vendidos}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colores.rejilla} /><XAxis dataKey="nombre" tick={{ fontSize: 11, fill: colores.texto }} /><YAxis tick={{ fill: colores.texto }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="unidades" fill="var(--accent)" radius={[5, 5, 0, 0]} /></BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="panel grafico dashboard-panel">
                    <h3>Stock actual vs. mínimo</h3><p>Productos con mayor nivel de alerta</p>
                    {stock.length === 0 ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={stock.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colores.rejilla} /><XAxis dataKey="codigo" tick={{ fontSize: 11, fill: colores.texto }} /><YAxis tick={{ fill: colores.texto }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="stock" name="Stock actual" fill="var(--accent)" /><Bar dataKey="stockMinimo" name="Stock mínimo" fill="#d9952e" /></BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="panel grafico dashboard-panel">
=======
                <div className="panel grafico">
                    <h3>Productos más vendidos</h3><p>Unidades vendidas en el período seleccionado</p>
                    {vendidos.length === 0 ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={vendidos}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colores.rejilla} /><XAxis dataKey="nombre" tick={{ fontSize: 11, fill: colores.texto }} /><YAxis tick={{ fill: colores.texto }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="unidades" fill="#3986c8" radius={[5, 5, 0, 0]} /></BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="panel grafico">
                    <h3>Stock actual vs. mínimo</h3><p>Productos con mayor nivel de alerta</p>
                    {stock.length === 0 ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={stock.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colores.rejilla} /><XAxis dataKey="codigo" tick={{ fontSize: 11, fill: colores.texto }} /><YAxis tick={{ fill: colores.texto }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="stock" name="Stock actual" fill="#3986c8" /><Bar dataKey="stockMinimo" name="Stock mínimo" fill="#d9952e" /></BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="panel grafico">
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                    <h3>Movimientos por día</h3><p>Entradas y salidas registradas en el período</p>
                    {dias.length === 0 || dias.every((dia) => dia.entradas === 0 && dia.salidas === 0) ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <LineChart data={dias}><CartesianGrid strokeDasharray="3 3" stroke={colores.rejilla} /><XAxis dataKey="fecha" tick={{ fontSize: 10, fill: colores.texto }} /><YAxis tick={{ fill: colores.texto }} /><Tooltip contentStyle={tooltipStyle} /><Line type="monotone" dataKey="entradas" stroke="#27965b" strokeWidth={2} /><Line type="monotone" dataKey="salidas" stroke="#d45b55" strokeWidth={2} /></LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
<<<<<<< HEAD
                <div className="panel grafico dashboard-panel">
=======
                <div className="panel grafico">
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
                    <h3>Ventas por categoría</h3><p>Distribución de ingresos en el período seleccionado</p>
                    {categorias.length === 0 ? <MensajeGraficoVacio /> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart><Pie data={categorias} dataKey="ingresos" nameKey="categoria" outerRadius={90} label={{ fill: colores.texto, fontSize: 11 }}>{categorias.map((categoria, indice) => <Cell key={categoria.categoriaId} fill={COLORES_CATEGORIA[indice % COLORES_CATEGORIA.length]} />)}</Pie><Tooltip formatter={(valor) => bs(Number(valor))} contentStyle={tooltipStyle} /></PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
}
