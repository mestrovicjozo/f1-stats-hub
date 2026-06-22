import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { login, reset } from "../features/auth/authSlice.js";
import Spinner from "../components/Spinner.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (s) => s.auth
  );

  useEffect(() => {
    if (isError) toast.error(message);
    if (isSuccess || user) nav("/");
    dispatch(reset());
  }, [user, isError, isSuccess, message, nav, dispatch]);

  if (isLoading) return <Spinner />;

  const submit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="card form-card">
      <h1>Prijava</h1>
      <p className="lead">Prijavi se za dodavanje favorita.</p>
      <form onSubmit={submit}>
        <div className="form-row">
          <label>Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Lozinka</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button className="btn" type="submit">Prijavi se</button>
      </form>
    </div>
  );
}
