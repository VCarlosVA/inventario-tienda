import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export default function Modal({
    titulo,
    cerrar,
    children,
}: {
    titulo: string;
    cerrar: () => void;
    children: ReactNode;
}) {
    const dialogoRef = useRef<HTMLDivElement>(null);
    const tituloId = useId();
    const cerrarRef = useRef(cerrar);
    cerrarRef.current = cerrar;

    useEffect(() => {
        const elementoAnterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const dialogo = dialogoRef.current;
        const enfocable = dialogo?.querySelector<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        (enfocable ?? dialogo)?.focus();

        function manejarTeclado(evento: KeyboardEvent) {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                cerrarRef.current();
                return;
            }
            if (evento.key !== 'Tab' || !dialogo) return;
            const elementos = Array.from(
                dialogo.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
                ),
            ).filter((elemento) => elemento.offsetParent !== null);
            if (elementos.length === 0) {
                evento.preventDefault();
                dialogo.focus();
                return;
            }
            const primero = elementos[0];
            const ultimo = elementos[elementos.length - 1];
            if (evento.shiftKey && document.activeElement === primero) {
                evento.preventDefault();
                ultimo.focus();
            } else if (!evento.shiftKey && document.activeElement === ultimo) {
                evento.preventDefault();
                primero.focus();
            }
        }

        document.addEventListener('keydown', manejarTeclado);
        return () => {
            document.removeEventListener('keydown', manejarTeclado);
            elementoAnterior?.focus();
        };
    }, []);

    return (
        <div
            className="modal-fondo"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) cerrar();
            }}
        >
            <div
                ref={dialogoRef}
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                tabIndex={-1}
            >
                <div className="modal-head">
                    <h3 id={tituloId}>{titulo}</h3>
                    <button type="button" className="icon-btn" onClick={cerrar} aria-label="Cerrar ventana">
                        <X size={19} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
