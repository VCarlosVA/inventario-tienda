import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { cliente, mensajeError } from '../api/cliente';
import { productosApi } from '../api/api';
import { Encabezado } from '../components/UI';
import Modal from '../components/Modal';
import { useAvisos } from '../context/avisos';
import { useCarrito } from '../context/CarritoContext';
import { useDebounce } from '../hooks/useDebounce';
import type { Producto } from '../types';
import { Search, ShoppingCart, Plus, Minus, Trash2, ReceiptText, Download, Printer, RefreshCw, CheckCircle2, Eye } from 'lucide-react';

type DetalleVenta = { id: number; nombreProducto: string; codigoProducto: string; cantidad: number; precioUnitario: number; subtotal: number };
type VentaGuardada = { id: number; numero: string; total: number; metodoPago: string; observacion?: string | null; creadoEn: string; detalles: DetalleVenta[] };
type VentaDetalle = VentaGuardada & { usuario: { nombre: string }; detalles: DetalleVenta[] };
const dinero = (n: number) => `Bs ${n.toFixed(2)}`;

function CantidadEditable({ cantidad, stock, onGuardar }: { cantidad: number; stock: number; onGuardar: (valor: number) => void }) {
  const [borrador, setBorrador] = useState(String(cantidad));
  useEffect(() => setBorrador(String(cantidad)), [cantidad]);

  function validar() {
    const valor = Number(borrador);
    if (!/^\d+$/.test(borrador) || !Number.isSafeInteger(valor) || valor < 1 || valor > stock) {
      setBorrador(String(cantidad));
      return;
    }
    onGuardar(valor);
  }

  return <input
    className="ventas-cantidad-input"
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    aria-label={`Cantidad, máximo ${stock}`}
    title={`Cantidad disponible: ${stock}`}
    value={borrador}
    onChange={e => { if (/^\d*$/.test(e.target.value)) setBorrador(e.target.value); }}
    onBlur={validar}
    onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
  />;
}

export default function Ventas() {
  const { avisar } = useAvisos();
  const [productos, setProductos] = useState<Producto[]>([]);
  const { items: carrito, setItems: setCarrito, metodoPago, setMetodoPago, observacion, setObservacion, limpiar } = useCarrito();
  const [buscar, setBuscar] = useState('');
  const envioEnCurso = useRef(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [historial, setHistorial] = useState<VentaGuardada[]>([]);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [ventaDetalle, setVentaDetalle] = useState<VentaDetalle | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const buscarDiferido = useDebounce(buscar.trim(), 300);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [p, v] = await Promise.all([productosApi.listar({ pagina: 1, limite: 100, buscar: buscarDiferido || undefined }), cliente.get('/ventas?limite=10')]);
      setProductos(p.data.datos ?? []);
      setHistorial(v.data ?? []);
    } catch (e) { avisar('error', mensajeError(e)); }
    finally { setCargando(false); }
  }, [avisar, buscarDiferido]);
  useEffect(() => { void cargar(); }, [cargar]);

  const filtrados = useMemo(() => {
    const q = buscar.trim().toLocaleLowerCase();
    return productos.filter(p => p.stock > 0 && (!q || `${p.nombre} ${p.codigo}`.toLocaleLowerCase().includes(q)));
  }, [productos, buscar]);
  const total = carrito.reduce((s, i) => s + i.producto.precioVenta * i.cantidad, 0);
  const unidades = carrito.reduce((s, i) => s + i.cantidad, 0);

  function agregar(producto: Producto) {
    setCarrito(actual => {
      const existente = actual.find(i => i.producto.id === producto.id);
      if (existente) return actual.map(i => i.producto.id === producto.id ? { ...i, cantidad: Math.min(i.cantidad + 1, producto.stock) } : i);
      return [...actual, { producto, cantidad: 1 }];
    });
  }
  function cambiarCantidad(id: number, cantidad: number) {
    setCarrito(actual => actual.map(i => i.producto.id === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.producto.stock)) } : i));
  }
  function quitar(id: number) { setCarrito(actual => actual.filter(i => i.producto.id !== id)); }
  function cancelarVenta() {
    if (window.confirm('¿Deseas cancelar la venta actual y vaciar el carrito?')) limpiar();
  }

  async function confirmar(e: FormEvent) {
    e.preventDefault();
    if (!carrito.length || guardando || envioEnCurso.current) return;
    envioEnCurso.current = true;
    setGuardando(true);
    try {
      const r = await cliente.post('/ventas', { items: carrito.map(i => ({ productoId: i.producto.id, cantidad: i.cantidad })), metodoPago, observacion: observacion.trim() || undefined });
      limpiar();
      avisar('exito', `Venta ${r.data.numero} registrada correctamente. Total: ${dinero(Number(r.data.total))}.`);
      if (r.data.alertasStockBajo?.length) avisar('aviso', `Hay ${r.data.alertasStockBajo.length} producto(s) con stock mínimo o bajo.`);
      await cargar();
      setMostrarHistorial(true);
    } catch (e) { avisar('error', mensajeError(e)); await cargar(); }
    finally { envioEnCurso.current = false; setGuardando(false); }
  }
  async function verDetalle(id: number) {
    setCargandoDetalle(true);
    try {
      const r = await cliente.get(`/ventas/${id}`);
      setVentaDetalle(r.data as VentaDetalle);
    } catch (e) { avisar('error', mensajeError(e)); }
    finally { setCargandoDetalle(false); }
  }

  async function descargar(id: number, numero: string) {
    try {
      const r = await cliente.get(`/ventas/${id}/comprobante`, { responseType: 'blob' });
      const url = URL.createObjectURL(r.data); const a = document.createElement('a'); a.href = url; a.download = `comprobante-${numero}.pdf`; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (e) { avisar('error', mensajeError(e)); }
  }
  async function imprimir(id: number) {
    const ventana = window.open('', '_blank');
    if (!ventana) { avisar('aviso', 'Permite las ventanas emergentes para abrir el comprobante e imprimirlo.'); return; }
    try {
      const r = await cliente.get(`/ventas/${id}/comprobante`, { responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      ventana.location.href = url;
    } catch (e) { ventana.close(); avisar('error', mensajeError(e)); }
  }

  return <div className="ventas-pagina">
    <Encabezado titulo="Punto de venta" descripcion="Registra ventas, administra el carrito y controla el stock en tiempo real." />
    <div className="ventas-acciones-superiores">
      <div className="ventas-indicador"><span className="ventas-indicador-icono"><ShoppingCart size={19}/></span><div><small>Productos en carrito</small><strong>{unidades} unidades</strong></div></div>
      <div className="ventas-indicador"><span className="ventas-indicador-icono"><ReceiptText size={19}/></span><div><small>Total de la venta</small><strong>{dinero(total)}</strong></div></div>
      <button className="btn btn-secundario" type="button" onClick={() => setMostrarHistorial(v => !v)}><ReceiptText size={16}/>{mostrarHistorial ? 'Ocultar historial' : 'Ver ventas recientes'}</button>
      <button className="btn btn-secundario" type="button" onClick={() => void cargar()}><RefreshCw size={16}/>Actualizar</button>
    </div>
    <div className="ventas-layout">
      <section className="panel ventas-catalogo">
        <div className="ventas-seccion-cabecera"><div><h2>Productos disponibles</h2><p>Selecciona los productos para agregarlos a la venta.</p></div><span className="ventas-contador">{filtrados.length} disponibles</span></div>
        <label className="ventas-busqueda"><Search size={18}/><input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="Buscar por nombre o código..." /></label>
        {cargando ? <div className="ventas-vacio">Cargando productos...</div> : filtrados.length === 0 ? <div className="ventas-vacio">No se encontraron productos con stock disponible.</div> : <div className="ventas-productos-grid">
          {filtrados.map(p => <button type="button" key={p.id} className="ventas-producto" onClick={() => agregar(p)}>
            <div className="ventas-producto-imagen">{p.imagenUrl ? <img src={p.imagenUrl} alt={p.nombre}/> : <ShoppingCart size={23}/>}</div>
            <div className="ventas-producto-info"><strong>{p.nombre}</strong><small>{p.codigo} · Stock: {p.stock} {p.unidad}</small><b>{dinero(Number(p.precioVenta))}</b></div><span className="ventas-agregar"><Plus size={17}/></span>
          </button>)}
        </div>}
      </section>
      <aside className="panel ventas-carrito">
        <div className="ventas-seccion-cabecera"><div><h2>Tu venta</h2><p>{carrito.length} producto(s) diferentes</p></div><div className="ventas-cabecera-carrito"><span className="ventas-carrito-icono"><ShoppingCart size={19}/></span>{carrito.length > 0 && <button type="button" className="btn btn-secundario btn-pequeno" onClick={cancelarVenta}>Cancelar venta</button>}</div></div>
        {carrito.length === 0 ? <div className="ventas-carrito-vacio"><ShoppingCart size={34}/><strong>El carrito está vacío</strong><span>Selecciona productos del catálogo para comenzar.</span></div> : <div className="ventas-carrito-items">{carrito.map(i => <div className="ventas-carrito-item" key={i.producto.id}>
          <div className="ventas-carrito-item-info"><strong>{i.producto.nombre}</strong><small>{dinero(Number(i.producto.precioVenta))} por {i.producto.unidad}</small></div>
          <div className="ventas-cantidad"><button type="button" aria-label="Disminuir cantidad" onClick={() => cambiarCantidad(i.producto.id, i.cantidad - 1)}><Minus size={13}/></button><CantidadEditable cantidad={i.cantidad} stock={i.producto.stock} onGuardar={valor => cambiarCantidad(i.producto.id, valor)}/><button type="button" aria-label="Aumentar cantidad" disabled={i.cantidad >= i.producto.stock} onClick={() => cambiarCantidad(i.producto.id, i.cantidad + 1)}><Plus size={13}/></button></div>
          <strong className="ventas-subtotal">{dinero(Number(i.producto.precioVenta) * i.cantidad)}</strong><button type="button" className="ventas-quitar" aria-label="Quitar producto" onClick={() => quitar(i.producto.id)}><Trash2 size={16}/></button>
        </div>)}</div>}
        <form className="ventas-resumen" onSubmit={confirmar}>
          <label>Método de pago<select value={metodoPago} onChange={e => setMetodoPago(e.target.value)}><option value="efectivo">Efectivo</option><option value="qr">QR</option><option value="tarjeta">Tarjeta</option><option value="transferencia">Transferencia</option></select></label>
          <label>Observación (opcional)<input maxLength={255} value={observacion} onChange={e => setObservacion(e.target.value)} placeholder="Detalle adicional de la venta"/></label>
          <div className="ventas-total-linea"><span>Subtotal</span><strong>{dinero(total)}</strong></div><div className="ventas-total-linea ventas-total-final"><span>Total a cobrar</span><strong>{dinero(total)}</strong></div>
          <button className="btn btn-primario ventas-confirmar" type="submit" disabled={!carrito.length || guardando}>{guardando ? 'Procesando venta...' : <><CheckCircle2 size={17}/> Confirmar venta</>}</button>
          <small className="ventas-nota">Al confirmar, el sistema registrará la venta y descontará automáticamente las existencias.</small>
        </form>
      </aside>
    </div>
    {mostrarHistorial && <section className="panel ventas-historial"><div className="ventas-seccion-cabecera"><div><h2>Ventas recientes</h2><p>Últimas operaciones registradas.</p></div></div>{historial.length === 0 ? <div className="ventas-vacio">Todavía no hay ventas registradas.</div> : <div className="tabla-scroll"><table className="tabla"><thead><tr><th>Comprobante</th><th>Fecha</th><th>Productos</th><th>Pago</th><th>Total</th><th>Acciones</th></tr></thead><tbody>{historial.map(v => <tr key={v.id}><td><strong>{v.numero}</strong></td><td>{new Date(v.creadoEn).toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}</td><td>{v.detalles?.reduce((s,d) => s + d.cantidad, 0) ?? 0} unidades</td><td>{v.metodoPago}</td><td><strong>{dinero(Number(v.total))}</strong></td><td><div className="ventas-acciones-pdf"><button type="button" className="btn btn-secundario btn-pequeno" onClick={() => void verDetalle(v.id)} title="Ver detalles" aria-label={`Ver detalles de ${v.numero}`}><Eye size={14}/></button><button type="button" className="btn btn-secundario btn-pequeno" onClick={() => void descargar(v.id, v.numero)} title="Descargar PDF" aria-label={`Descargar comprobante ${v.numero}`}><Download size={14}/></button><button type="button" className="btn btn-secundario btn-pequeno" onClick={() => void imprimir(v.id)} title="Abrir para imprimir" aria-label={`Imprimir comprobante ${v.numero}`}><Printer size={14}/></button></div></td></tr>)}</tbody></table></div>}</section>}
    {cargandoDetalle && <Modal titulo="Detalle de venta" cerrar={() => setCargandoDetalle(false)}><div className="modal-form">Cargando información de la venta...</div></Modal>}
    {ventaDetalle && <Modal titulo={`Detalle de ${ventaDetalle.numero}`} cerrar={() => setVentaDetalle(null)}><div className="venta-detalle-modal">
      <div className="venta-detalle-datos"><div><small>Fecha</small><strong>{new Date(ventaDetalle.creadoEn).toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}</strong></div><div><small>Atendido por</small><strong>{ventaDetalle.usuario?.nombre ?? 'Usuario'}</strong></div><div><small>Método de pago</small><strong>{ventaDetalle.metodoPago.toUpperCase()}</strong></div></div>
      <div className="tabla-scroll"><table className="tabla"><thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>{ventaDetalle.detalles.map(d => <tr key={d.id}><td><strong>{d.nombreProducto}</strong><small className="venta-detalle-codigo">{d.codigoProducto}</small></td><td>{d.cantidad}</td><td>{dinero(Number(d.precioUnitario))}</td><td>{dinero(Number(d.subtotal))}</td></tr>)}</tbody></table></div>
      {ventaDetalle.observacion && <p className="venta-detalle-observacion"><strong>Observación:</strong> {ventaDetalle.observacion}</p>}
      <div className="venta-detalle-total"><span>Total de la venta</span><strong>{dinero(Number(ventaDetalle.total))}</strong></div>
      <div className="modal-acciones"><button type="button" className="btn btn-secundario" onClick={() => void descargar(ventaDetalle.id, ventaDetalle.numero)}><Download size={15}/> Descargar PDF</button><button type="button" className="btn btn-primario" onClick={() => void imprimir(ventaDetalle.id)}><Printer size={15}/> Imprimir</button></div>
    </div></Modal>}
  </div>;
}
