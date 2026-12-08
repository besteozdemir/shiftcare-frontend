import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layouts/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import NursesPage from './pages/NursesPage.jsx';
import ShiftsPage from './pages/ShiftsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/nurses" replace />} />
        <Route path="overview" element={<DashboardPage />} />
        <Route path="nurses" element={<NursesPage />} />
        <Route path="shifts" element={<ShiftsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
