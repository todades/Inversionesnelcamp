import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { InventoryProvider } from './context/InventoryContext';
import { SalesProvider } from './context/SalesContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Proveedores from './pages/Proveedores';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Forbidden from './pages/Forbidden';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <InventoryProvider>
          <SalesProvider>
            <CurrencyProvider>
            <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/forbidden" element={<Forbidden />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/inventario" element={<Inventory />} />
                  <Route path="/ventas" element={<Sales />} />
                  <Route path="/proveedores" element={<Proveedores />} />

                  <Route element={<ProtectedRoute requiredRole="gerente" />}>
                    <Route path="/reportes" element={<Reports />} />
                    <Route path="/usuarios" element={<Users />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            </HashRouter>
          </CurrencyProvider>
        </SalesProvider>
      </InventoryProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}
