import { createContext, useContext } from 'react';

export type TipoAviso = 'exito' | 'aviso' | 'error' | 'info';

export interface AvisosApi {
    avisar: (tipo: TipoAviso, texto: string) => void;
}

export const AvisosContext = createContext<AvisosApi>({ avisar: () => undefined });
export const useAvisos = () => useContext(AvisosContext);
