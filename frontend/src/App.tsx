import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Protegida from './components/Protegida';
import Layout from './components/Layout';
import { Login, Registro, Olvide, Restablecer } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Catalogos from './pages/Catalogos';
import Movimientos from './pages/Movimientos';
import Reportes from './pages/Reportes';
import { Usuarios, Bitacora } from './pages/Administracion';
export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/registro" element={<Registro />} />
                        <Route path="/olvide-password" element={<Olvide />} />
                        <Route path="/restablecer-password" element={<Restablecer />} />
                        <Route element={<Protegida />}>
                            <Route element={<Layout />}>
                                <Route index element={<Dashboard />} />
                                <Route path="productos" element={<Catalogos key="productos" tipo="productos" />} />
                                <Route
                                    path="categorias"
                                    element={<Catalogos key="categorias" tipo="categorias" />}
                                />
                                <Route
                                    path="proveedores"
                                    element={<Catalogos key="proveedores" tipo="proveedores" />}
                                />
                                <Route path="movimientos" element={<Movimientos />} />
                                <Route path="reportes" element={<Reportes />} />
                                <Route element={<Protegida admin />}>
                                    <Route path="usuarios" element={<Usuarios />} />
                                    <Route path="bitacora" element={<Bitacora />} />
                                </Route>
                            </Route>
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}
