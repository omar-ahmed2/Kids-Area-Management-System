import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Lazy load pages
const LoginPage = React.lazy(() => import('../pages/LoginPage'));
const DashboardPage = React.lazy(() => import('../pages/DashboardPage'));
const CheckInPage = React.lazy(() => import('../pages/CheckInPage'));
const ActiveSessionsPage = React.lazy(() => import('../pages/ActiveSessionsPage'));
const CheckOutPage = React.lazy(() => import('../pages/CheckOutPage'));
const ChildrenPage = React.lazy(() => import('../pages/ChildrenPage'));
const ChildHistoryPage = React.lazy(() => import('../pages/ChildHistoryPage'));
const BranchesPage = React.lazy(() => import('../pages/BranchesPage'));
const BranchDetailsPage = React.lazy(() => import('../pages/BranchDetailsPage'));
const CafeteriaPage = React.lazy(() => import('../pages/CafeteriaPage'));
const FinancePage = React.lazy(() => import('../pages/FinancePage'));
const ReportsPage = React.lazy(() => import('../pages/ReportsPage'));
const UsersPage = React.lazy(() => import('../pages/UsersPage'));
const SettingsPage = React.lazy(() => import('../pages/SettingsPage'));
const ShiftsPage = React.lazy(() => import('../pages/ShiftsPage'));

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <React.Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div></div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/check-in" element={<CheckInPage />} />
            <Route path="/active-sessions" element={<ActiveSessionsPage />} />
            <Route path="/check-out" element={<CheckOutPage />} />
            <Route path="/children" element={<ChildrenPage />} />
            <Route path="/children/:childId/history" element={<ChildHistoryPage />} />
            <Route path="/branches" element={<ProtectedRoute allowedRoles={['super_admin']}><BranchesPage /></ProtectedRoute>} />
            <Route path="/branches/:branchId" element={<ProtectedRoute allowedRoles={['super_admin']}><BranchDetailsPage /></ProtectedRoute>} />
            <Route path="/cafeteria" element={<CafeteriaPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/users" element={<ProtectedRoute allowedRoles={['super_admin']}><UsersPage /></ProtectedRoute>} />
            <Route path="/shifts" element={<ProtectedRoute allowedRoles={['super_admin', 'branch_admin']}><ShiftsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
};
