import { useState, type FormEvent } from 'react';
import axios, { type AxiosResponse } from 'axios';
import { Download, FileText } from 'lucide-react';
import { categoriasApi, proveedoresApi, reportesApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { Encabezado, Boton } from '../components/UI';
import { useEffect } from 'react';
import type { Categoria, Proveedor } from '../types';
import { useAvisos } from '../context/avisos';
<<<<<<< HEAD
async function descargar(promise: Promise<AxiosResponse<Blob>>, nombre: string) {
=======
async function descargar(promise: Promise<any>, nombre: string) {
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
    const r = await promise;
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
}
export default function Reportes() {
    const { avisar } = useAvisos();
    const [cats, C] = useState<Categoria[]>([]),
        [provs, P] = useState<Proveedor[]>([]),
        [cat, SC] = useState(''),
        [prov, SP] = useState(''),
        [bajo, SB] = useState(false),
        [desde, SD] = useState(''),
        [hasta, SH] = useState(''),
        [tipo, ST] = useState(''),
        [motivo, SM] = useState(''),
        [error, E] = useState(''),
        [cargando, L] = useState(false);
    useEffect(() => {
        Promise.all([categoriasApi.listar(), proveedoresApi.listar()])
            .then(([a, b]) => {
                C(a.data);
                P(b.data);
            })
            .catch((e) => E(mensajeError(e)));
    }, []);
    async function inv(e: FormEvent) {
        e.preventDefault();
        E('');
        L(true);
        try {
            await descargar(
                reportesApi.inventario({
                    ...(cat ? { categoriaId: Number(cat) } : {}),
                    ...(prov ? { proveedorId: Number(prov) } : {}),
                    soloStockBajo: bajo,
                }),
                'reporte-inventario.pdf',
            );
            avisar('exito', 'El reporte de inventario se descargó correctamente.');
        } catch (e) {
            E(await errorBlob(e));
        } finally {
            L(false);
        }
    }
    async function mov(e: FormEvent) {
        e.preventDefault();
        E('');
        if (!desde || !hasta) {
            E('El rango de fechas es obligatorio.');
            return;
        }
        if (new Date(hasta) < new Date(desde)) {
            E('La fecha hasta no puede ser anterior a desde.');
            return;
        }
        if ((new Date(hasta).getTime() - new Date(desde).getTime()) / 86400000 > 366) {
            E('El rango máximo permitido es de 366 días.');
            return;
        }
        L(true);
        try {
            await descargar(
                reportesApi.movimientos({
                    desde,
                    hasta,
                    ...(tipo ? { tipo } : {}),
                    ...(motivo ? { motivo } : {}),
                }),
                'reporte-movimientos.pdf',
            );
            avisar('exito', 'El reporte de movimientos se descargó correctamente.');
        } catch (e) {
            E(await errorBlob(e));
        } finally {
            L(false);
        }
    }
    async function errorBlob(error: unknown): Promise<string> {
        try {
            if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
                const texto = await error.response.data.text();
                const respuesta: unknown = JSON.parse(texto);
                if (typeof respuesta === 'object' && respuesta !== null && 'message' in respuesta) {
                    const mensaje = respuesta.message;
                    if (Array.isArray(mensaje)) return mensaje.map(String).join('. ');
                    if (typeof mensaje === 'string' && mensaje.length > 0) return mensaje;
                }
                return texto;
            }
        } catch {
            // Si el cuerpo no es JSON válido, se conserva el mensaje HTTP original.
        }
        return mensajeError(error);
    }
    return (
        <>
            <Encabezado
                titulo="Reportes en PDF"
                descripcion="Genera documentos descargables con filtros del inventario y movimientos."
            />
            {error && <div className="alerta error">{error}</div>}
            <div className="reportes-grid">
                <div className="panel reporte-card">
                    <div className="reporte-icono">
                        <FileText />
                    </div>
                    <h3>Reporte de inventario</h3>
                    <p>Existencias, costos y valor de venta de los productos.</p>
                    <form className="formulario" onSubmit={inv}>
                        <label>
                            Categoría
                            <select value={cat} onChange={(e) => SC(e.target.value)}>
                                <option value="">Todas las categorías</option>
                                {cats.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Proveedor
                            <select value={prov} onChange={(e) => SP(e.target.value)}>
                                <option value="">Todos los proveedores</option>
                                {provs.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="check-label">
                            <input
                                type="checkbox"
                                checked={bajo}
                                onChange={(e) => SB(e.target.checked)}
                            />{' '}
                            Solo productos con stock bajo
                        </label>
                        <Boton type="submit" disabled={cargando}>
                            <Download size={17} /> Descargar PDF
                        </Boton>
                    </form>
                </div>
                <div className="panel reporte-card">
                    <div className="reporte-icono">
                        <FileText />
                    </div>
                    <h3>Reporte de movimientos</h3>
                    <p>Historial detallado de entradas y salidas.</p>
                    <form className="formulario" onSubmit={mov}>
                        <div className="form-grid">
                            <label>
                                Desde *
                                <input
                                    type="date"
                                    value={desde}
                                    onChange={(e) => SD(e.target.value)}
                                    required
                                />
                            </label>
                            <label>
                                Hasta *
                                <input
                                    type="date"
                                    value={hasta}
                                    onChange={(e) => SH(e.target.value)}
                                    required
                                />
                            </label>
                        </div>
                        <label>
                            Tipo
                            <select value={tipo} onChange={(e) => ST(e.target.value)}>
                                <option value="">Todos</option>
                                <option value="entrada">Entrada</option>
                                <option value="salida">Salida</option>
                            </select>
                        </label>
                        <label>
                            Motivo
                            <select value={motivo} onChange={(e) => SM(e.target.value)}>
                                <option value="">Todos</option>
                                {[
                                    'compra',
                                    'inventario_inicial',
                                    'devolucion_cliente',
                                    'venta',
                                    'merma',
                                    'devolucion_proveedor',
                                    'ajuste',
                                ].map((m) => (
                                    <option key={m} value={m}>
                                        {m.replace(/_/g, ' ')}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <small className="ayuda">
                            Rango obligatorio · Máximo 366 días · Límite del backend: 5.000 filas.
                        </small>
                        <Boton type="submit" disabled={cargando}>
                            <Download size={17} /> Descargar PDF
                        </Boton>
                    </form>
                </div>
            </div>
        </>
    );
}
