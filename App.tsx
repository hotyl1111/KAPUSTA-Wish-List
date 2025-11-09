
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { WishlistProvider } from './hooks/useWishlists';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import WishlistPage from './pages/WishlistPage';
import Header from './components/Header';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <WishlistProvider>
        <HashRouter>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto p-4 md:p-6">
              <AppRoutes />
            </main>
          </div>
        </HashRouter>
      </WishlistProvider>
    </AuthProvider>
  );
};

const AppRoutes: React.FC = () => {
  const { currentUser } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={!currentUser ? <LoginPage /> : <Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={currentUser ? <DashboardPage /> : <Navigate to="/login" />} />
      <Route path="/wishlist/:id" element={<WishlistPage />} />
      <Route path="*" element={<Navigate to={currentUser ? "/dashboard" : "/login"} />} />
    </Routes>
  );
};

export default App;
