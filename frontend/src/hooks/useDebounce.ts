import { useEffect, useState } from 'react';

// Devuelve `valor` con retraso: solo cambia cuando deja de cambiar durante `retardoMs`.
// Sirve para no llamar al servidor en cada letra que se escribe en el buscador.
export function useDebounce<T>(valor: T, retardoMs = 350): T {
    const [valorDiferido, setValorDiferido] = useState(valor);
    useEffect(() => {
        const temporizador = setTimeout(() => setValorDiferido(valor), retardoMs);
        return () => clearTimeout(temporizador);
    }, [valor, retardoMs]);
    return valorDiferido;
}
