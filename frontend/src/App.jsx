import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import EmployeeList from './pages/EmployeeList.jsx';
import EmployeeAdd from './pages/EmployeeAdd.jsx';
import EmployeeView from './pages/EmployeeView.jsx';
import EmployeeEdit from './pages/EmployeeEdit.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Navigate to="/employees" replace />} />

          {/* Public pages. Logged-in users are sent to /employees. */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>

          {/* Protected pages. Logged-out users are sent to /login. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/employees" element={<EmployeeList />} />
            <Route path="/employees/add" element={<EmployeeAdd />} />
            <Route path="/employees/:id" element={<EmployeeView />} />
            <Route path="/employees/:id/edit" element={<EmployeeEdit />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
