import { useEffect, useState } from 'react';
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
import type { Resumen } from '../types';
const bs = (v: number) =>
    new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB',
        maximumFractionDigits: 2,
    }).format(v);
export default function Dashboard() {
    const [resumen, S] = useState<Resumen | null>(null),
        [vendidos, V] = useState<any[]>([]),
        [stock, ST] = useState<any[]>([]),
        [dias, D] = useState<any[]>([]),
        [categorias, C] = useState<any[]>([]),
        [error, E] = useState(''),
        [cargando, L] = useState(true);
    useEffect(() => {
        Promise.all([
            estadisticasApi.resumen(),
            estadisticasApi.masVendidos(),
            estadisticasApi.stock(),
            estadisticasApi.porDia(),
            estadisticasApi.porCategoria(),
        ])
            .then(([a, b, c, d, e]) => {
                S(a.data);
                V(b.data.datos || []);
                ST(c.data.datos || []);
                D(d.data.datos || []);
                C(e.data.datos || []);
            })
            .catch((e) => E(mensajeError(e)))
            .finally(() => L(false));
    }, []);
    if (cargando) return <Cargando />;
    if (error) return <div className="alerta error">{error}</div>;
    const inv = resumen?.inventario;
    const cards = [
        { t: 'Productos registrados', v: inv?.totalProductos ?? 0, icon: Boxes },
        { t: 'Unidades en stock', v: inv?.unidadesEnStock ?? 0, icon: ChartColumnIncreasing },
        {
            t: 'Productos con stock bajo',
            v: inv?.productosStockBajo ?? 0,
            icon: AlertTriangle,
            alert: true,
        },
        { t: 'Ventas del mes', v: bs(resumen?.ventasMes.ingresos || 0), icon: TrendingUp },
    ];
    return (
        <>
            <Encabezado
                titulo="Resumen general"
                descripcion="Indicadores principales del inventario y actividad comercial."
            />
            <div className="metricas">
                {cards.map((c, i) => (
                    <div className="metrica" key={c.t}>
                        <div className={`metrica-icono m${i}`}>
                            <c.icon size={20} />
                        </div>
                        <div>
                            <span>{c.t}</span>
                            <strong>{c.v}</strong>
                        </div>
                    </div>
                ))}
            </div>
            <div className="metricas metricas-secundarias">
                <div className="metrica">
                    <div className="metrica-icono m4">
                        <Wallet />
                    </div>
                    <div>
                        <span>Valor de inventario (compra)</span>
                        <strong>{bs(inv?.valorInventarioCompra || 0)}</strong>
                    </div>
                </div>
                <div className="metrica">
                    <div className="metrica-icono m1">
                        <Wallet />
                    </div>
                    <div>
                        <span>Valor de inventario (venta)</span>
                        <strong>{bs(inv?.valorInventarioVenta || 0)}</strong>
                    </div>
                </div>
                <div className="metrica">
                    <div className="metrica-icono m2">
                        <AlertTriangle />
                    </div>
                    <div>
                        <span>Productos sin stock</span>
                        <strong>{inv?.productosSinStock ?? 0}</strong>
                    </div>
                </div>
            </div>
            <div className="graficos-grid">
                <div className="panel grafico">
                    <h3>Productos más vendidos</h3>
                    <p>Unidades vendidas por producto</p>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={vendidos}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="unidades" fill="#2e75b6" radius={[5, 5, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="panel grafico">
                    <h3>Stock actual vs. mínimo</h3>
                    <p>Productos con mayor nivel de alerta</p>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={stock.slice(0, 8)}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="codigo" tick={{ fontSize: 11 }} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="stock" name="Stock actual" fill="#2e75b6" />
                            <Bar dataKey="stockMinimo" name="Stock mínimo" fill="#e6a23c" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="panel grafico">
                    <h3>Movimientos por día</h3>
                    <p>Entradas y salidas registradas</p>
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={dias}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="fecha" tick={{ fontSize: 10 }} />
                            <YAxis />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey="entradas"
                                stroke="#1b7f3b"
                                strokeWidth={2}
                            />
                            <Line
                                type="monotone"
                                dataKey="salidas"
                                stroke="#b42318"
                                strokeWidth={2}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="panel grafico">
                    <h3>Ventas por categoría</h3>
                    <p>Distribución de ingresos por categoría</p>
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={categorias}
                                dataKey="ingresos"
                                nameKey="categoria"
                                outerRadius={90}
                                label
                            >
                                {categorias.map((_: any, i: number) => (
                                    <Cell
                                        key={i}
                                        fill={
                                            ['#2e75b6', '#1b7f3b', '#e6a23c', '#8b5cf6', '#0f766e'][
                                                i % 5
                                            ]
                                        }
                                    />
                                ))}
                            </Pie>
                            <Tooltip formatter={(v: any) => bs(Number(v))} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </>
    );
}
