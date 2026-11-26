// Misma regla que el backend (backend/src/auth/password-strength.ts).
// Si cambia allá, debe cambiar aquí: el medidor muestra lo que el servidor va a calcular.
export type NivelPassword = 'debil' | 'intermedia' | 'fuerte';

export const ETIQUETAS_NIVEL: Record<NivelPassword, string> = {
    debil: 'Débil',
    intermedia: 'Intermedia',
    fuerte: 'Fuerte',
};

export interface EvaluacionPassword {
    nivel: NivelPassword;
    tipos: number;
    longitud: number;
    sugerencias: string[];
}

export function evaluarPassword(password: string): EvaluacionPassword {
    // Tipos de caracteres: minúsculas, mayúsculas, números y símbolos
    const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
    const longitud = password.length;

    let nivel: NivelPassword = 'debil';
    if (longitud >= 12 && tipos === 4) nivel = 'fuerte';
    else if (longitud >= 8 && tipos >= 3) nivel = 'intermedia';

    const sugerencias: string[] = [];
    if (nivel !== 'fuerte') {
        if (longitud < 8) sugerencias.push('Usa al menos 8 caracteres.');
        if (tipos < 3) {
            sugerencias.push(
                'Combina al menos 3 tipos: minúsculas, mayúsculas, números y símbolos.',
            );
        }
        if (nivel === 'intermedia') {
            sugerencias.push('Para nivel fuerte: 12 o más caracteres y los 4 tipos.');
        }
    }
    return { nivel, tipos, longitud, sugerencias };
}
