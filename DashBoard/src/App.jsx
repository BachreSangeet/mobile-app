import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

import NavBar from './componenta/NavBar';
import Home from './pages/Home';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Doctors from './pages/Doctors';


function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        <NavBar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
   
<Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/products" element={<Products />} />
          <Route path="/doctors" element={<Doctors />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
