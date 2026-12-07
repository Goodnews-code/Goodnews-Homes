import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AuthModal } from './components/layout/AuthModal';
import { HomePage } from './pages/HomePage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { SeekerBidsPage } from './pages/SeekerBidsPage';
import { AdminVerificationPage } from './pages/AdminVerificationPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <MarketplaceProvider>
            <div className="min-vh-100 d-flex flex-column">
              <Navbar />
              <main className="flex-grow-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/properties/:id" element={<PropertyDetailPage />} />
                  <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
                  <Route path="/my-bids" element={<SeekerBidsPage />} />
                  <Route path="/admin/verifications" element={<AdminVerificationPage />} />
                </Routes>
              </main>
              <Footer />
              <AuthModal />
            </div>
          </MarketplaceProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
