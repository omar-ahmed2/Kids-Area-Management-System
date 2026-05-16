import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { AppRouter } from './router/AppRouter';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <AppRouter />
        <Toaster position="top-center" />
      </AuthProvider>
    </AppProvider>
  );
}
