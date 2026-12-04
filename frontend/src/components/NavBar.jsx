import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';

// The links change depending on whether the user is logged in.
export default function NavBar() {
  const { user, isLoggedIn, logout } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    notify('You have been logged out', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <nav className="navbar navbar-dark bg-primary shadow-sm">
      <div className="container d-flex flex-wrap gap-2">
        <Link className="navbar-brand" to="/">
          Employee Manager
        </Link>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {isLoggedIn ? (
            <>
              <NavLink className="btn btn-sm btn-outline-light" to="/employees" end>
                Employees
              </NavLink>
              <NavLink className="btn btn-sm btn-outline-light" to="/employees/add">
                Add Employee
              </NavLink>
              <span className="text-white small ms-2">Hi, {user.username}</span>
              <button type="button" className="btn btn-sm btn-light" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink className="btn btn-sm btn-outline-light" to="/login">
                Login
              </NavLink>
              <NavLink className="btn btn-sm btn-light" to="/signup">
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
