import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
import { PackageDetailPage } from './pages/PackageDetailPage.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import { ProtectedRoute } from './components/auth/ProtectedRoute.tsx';
import { AdminLayout } from './components/admin/AdminLayout.tsx';
import { ToastProvider } from './components/admin/ToastContext.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.tsx';
import { AdminPackagesPage } from './pages/admin/AdminPackagesPage.tsx';
import { AdminShuttlePage } from './pages/admin/AdminShuttlePage.tsx';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage.tsx';
import { AdminTestimonialsPage } from './pages/admin/AdminTestimonialsPage.tsx';
import { AdminGalleryPage } from './pages/admin/AdminGalleryPage.tsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.tsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Business Profile */}
              <Route path="/" element={<App />} />

              {/* Public Package Detail */}
              <Route path="/paket/:slug" element={<PackageDetailPage />} />

              {/* Admin Auth */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Dashboard */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="packages" element={<AdminPackagesPage />} />
                  <Route path="shuttle" element={<AdminShuttlePage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="testimonials" element={<AdminTestimonialsPage />} />
                  <Route path="gallery" element={<AdminGalleryPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </HelmetProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>
);
