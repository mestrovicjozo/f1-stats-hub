import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { register, reset } from "../features/auth/authSlice.js";
import Spinner from "../components/Spinner.jsx";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password2: "",
  });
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
    if (form.password !== form.password2)
      return toast.error("Lozinke se ne podudaraju");
    dispatch(register({ name: form.name, email: form.email, password: form.password }));
  };

  return (
    <div className="card form-card">
      <h1>Registracija</h1>
      <p className="lead">Otvori račun da označavaš favorite.</p>
      <form onSubmit={submit}>
        <div className="form-row">
          <label>Ime</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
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
        <div className="form-row">
          <label>Potvrdi lozinku</label>
          <input
            type="password"
            required
            value={form.password2}
            onChange={(e) => setForm({ ...form, password2: e.target.value })}
          />
        </div>
        <button className="btn" type="submit">Registriraj se</button>
      </form>
    </div>
  );
}
