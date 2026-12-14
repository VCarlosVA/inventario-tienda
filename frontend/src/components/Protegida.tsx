import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Protegida({ admin = false }: { admin?: boolean }) {
    const { usuario, cargando } = useAuth();
    if (cargando) return <div className="pantalla-carga">Comprobando sesión...</div>;
    if (!usuario) return <Navigate to="/login" replace />;
    if (admin && usuario.rol !== 'administrador') return <Navigate to="/panel" replace />;
    return <Outlet />;
}
