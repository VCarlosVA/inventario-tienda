import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
type Tema = 'claro' | 'oscuro';
const C = createContext<{ tema: Tema; alternar: () => void }>({
    tema: 'claro',
    alternar: () => {},
});
export function ThemeProvider({ children }: { children: ReactNode }) {
    const [tema, setTema] = useState<Tema>(
        () => (localStorage.getItem('inventario_tema') as Tema) || 'claro',
    );
    useEffect(() => {
        document.documentElement.dataset.theme = tema;
        localStorage.setItem('inventario_tema', tema);
    }, [tema]);
    return (
        <C.Provider
            value={{ tema, alternar: () => setTema((t) => (t === 'claro' ? 'oscuro' : 'claro')) }}
        >
            {children}
        </C.Provider>
    );
}
export const useTema = () => useContext(C);
