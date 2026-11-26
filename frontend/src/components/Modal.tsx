import type { ReactNode } from 'react';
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
    return (
        <div
            className="modal-fondo"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) cerrar();
            }}
        >
            <div className="modal">
                <div className="modal-head">
                    <h3>{titulo}</h3>
                    <button className="icon-btn" onClick={cerrar}>
                        <X size={19} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
