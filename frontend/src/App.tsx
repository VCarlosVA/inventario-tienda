import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CarritoProvider } from './context/CarritoContext';
import { ThemeProvider } from './context/ThemeContext';
import { AvisosProvider } from './context/AvisosProvider';
import Protegida from './components/Protegida';
import Layout from './components/Layout';
import { Login, Olvide, Restablecer } from './pages/Auth';
import Bienvenida from './pages/Bienvenida';
import Dashboard from './pages/Dashboard';
import Catalogos from './pages/Catalogos';
import Movimientos from './pages/Movimientos';
import Reportes from './pages/Reportes';
import Ventas from './pages/Ventas';
import { Usuarios, Bitacora } from './pages/Administracion';

export default function App() {
    return (
        <ThemeProvider>
            <AvisosProvider>
                <AuthProvider>
                    <CarritoProvider>
                        <BrowserRouter>
                            <Routes>
                                <Route path="/" element={<Bienvenida />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/registro" element={<Navigate to="/login" replace />} />
                                <Route path="/olvide-password" element={<Olvide />} />
                                <Route path="/restablecer-password" element={<Restablecer />} />
                                <Route element={<Protegida />}>
                                    <Route element={<Layout />}>
                                        <Route path="/panel" element={<Dashboard />} />
                                        <Route path="/productos" element={<Catalogos key="productos" tipo="productos" />} />
                                        <Route path="/categorias" element={<Catalogos key="categorias" tipo="categorias" />} />
                                        <Route path="/proveedores" element={<Catalogos key="proveedores" tipo="proveedores" />} />
                                        <Route path="/movimientos" element={<Movimientos />} />
                                        <Route path="/ventas" element={<Ventas />} />
                                        <Route path="/reportes" element={<Reportes />} />
                                        <Route element={<Protegida admin />}>
                                            <Route path="/usuarios" element={<Usuarios />} />
                                            <Route path="/bitacora" element={<Bitacora />} />
                                        </Route>
                                    </Route>
                                </Route>
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </BrowserRouter>
                    </CarritoProvider>
                </AuthProvider>
            </AvisosProvider>
        </ThemeProvider>
    );
}
