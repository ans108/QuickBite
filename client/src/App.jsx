import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import CustomerLayout from './components/CustomerLayout';
import AdminLayout from './components/admin/AdminLayout';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import SignInPage from './pages/SignInPage';
import TrackOrderPage from './pages/TrackOrderPage';
import MyOrdersPage from './pages/MyOrdersPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function AdminRoute({ children }) {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-8 h-8 text-[#0078AE] animate-spin" />
        <p className="text-sm font-bold text-gray-600">Verifying admin access...</p>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <NotFoundPage />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <ErrorBoundary>
              <Routes>
                {/* Standalone Auth Routes */}
                <Route path="/signin" element={<SignInPage defaultTab="login" />} />
                <Route path="/signup" element={<SignInPage defaultTab="register" />} />

                {/* Dedicated Admin Layout Routes */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage defaultTab="menu" />} />
                  <Route path="orders" element={<AdminDashboardPage defaultTab="orders" />} />
                  <Route path="vouchers" element={<AdminDashboardPage defaultTab="vouchers" />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Customer Storefront Layout Routes */}
                <Route element={<CustomerLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/track" element={<TrackOrderPage />} />
                  <Route path="/track/:orderId" element={<TrackOrderPage />} />
                  <Route path="/my-orders" element={<MyOrdersPage />} />
                </Route>

                {/* Catch-All 404 Not Found Route */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </ErrorBoundary>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
