import { useCallback, useRef, useState } from 'react';
import { Boton } from '../components/UI';
import Modal from '../components/Modal';

export function useConfirmacion() {
    const [mensaje, setMensaje] = useState<string | null>(null);
    const resolver = useRef<((resultado: boolean) => void) | null>(null);

    const confirmar = useCallback((texto: string) => {
        setMensaje(texto);
        return new Promise<boolean>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const resolverConfirmacion = (resultado: boolean) => {
        setMensaje(null);
        resolver.current?.(resultado);
        resolver.current = null;
    };

    const dialogo = mensaje ? (
        <Modal titulo="Confirmar acción" cerrar={() => resolverConfirmacion(false)}>
            <div className="confirmacion-contenido">
                <p>{mensaje}</p>
                <div className="modal-acciones">
                    <Boton kind="secundario" onClick={() => resolverConfirmacion(false)}>Cancelar</Boton>
                    <Boton kind="peligro" onClick={() => resolverConfirmacion(true)}>Sí, continuar</Boton>
                </div>
            </div>
        </Modal>
    ) : null;

    return { confirmar, dialogo };
}
