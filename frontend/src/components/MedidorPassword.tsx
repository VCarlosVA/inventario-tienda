import { ETIQUETAS_NIVEL, evaluarPassword } from '../lib/password';

export default function MedidorPassword({ password }: { password: string }) {
    if (!password) return null;
    const { nivel, sugerencias } = evaluarPassword(password);
    const segmentos = nivel === 'fuerte' ? 3 : nivel === 'intermedia' ? 2 : 1;
    return (
        <div className={`medidor medidor-${nivel}`} role="status">
            <div className="medidor-barras" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                    <i key={n} className={n <= segmentos ? 'activa' : ''} />
                ))}
            </div>
            <span className="medidor-texto">
                Fortaleza de la contraseña: <strong>{ETIQUETAS_NIVEL[nivel]}</strong>
            </span>
            {sugerencias.length > 0 && (
                <ul className="medidor-ayuda">
                    {sugerencias.map((s) => (
                        <li key={s}>{s}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}
