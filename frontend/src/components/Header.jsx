import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaSignInAlt, FaSignOutAlt, FaUser, FaStar } from "react-icons/fa";
import { logout, reset } from "../features/auth/authSlice.js";
import { clearFavorites } from "../features/favorites/favoritesSlice.js";

export default function Header() {
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    dispatch(clearFavorites());
    nav("/login");
  };

  return (
    <header className="header">
      <div className="race-car" aria-hidden="true">🏎️</div>
      <div className="race-smoke" aria-hidden="true">💨</div>
      <div className="logo">
        <Link to="/">
          <span className="dot" />
          F1 Stats Hub
        </Link>
      </div>
      <nav className="nav-links">
        <NavLink to="/seasons">Sezone</NavLink>
        <NavLink to="/drivers">Vozači</NavLink>
        <NavLink to="/constructors">Konstruktori</NavLink>
        <NavLink to="/analytics">Analitika</NavLink>
        {user && (
          <NavLink to="/favorites">
            <FaStar /> Omiljeni
          </NavLink>
        )}
      </nav>
      <div className="auth-links">
        {user ? (
          <>
            <span className="hi">Bok, {user.name}</span>
            <button className="btn" onClick={onLogout}>
              <FaSignOutAlt /> Odjava
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn ghost">
              <FaSignInAlt /> Prijava
            </Link>
            <Link to="/register" className="btn">
              <FaUser /> Registracija
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
