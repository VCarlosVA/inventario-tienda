import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

type Tema = 'claro' | 'oscuro';

interface TemaContexto {
    tema: Tema;
    alternar: () => void;
}

const C = createContext<TemaContexto>({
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

    const alternar = useCallback(() => {
        setTema((t) => (t === 'claro' ? 'oscuro' : 'claro'));
    }, []);

    const valor = useMemo(
        () => ({ tema, alternar }),
        [tema, alternar],
    );

    return (
        <C.Provider value={valor}>
            {children}
        </C.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTema = () => useContext(C);
