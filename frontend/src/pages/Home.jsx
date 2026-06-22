import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaUsers,
  FaIndustry,
  FaFlagCheckered,
  FaTrophy,
  FaArrowRight,
  FaCalendarAlt,
  FaChartBar,
} from "react-icons/fa";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";

export default function Home() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api
      .get("/analytics/summary")
      .then((r) => setData(r.data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  return (
    <>
      <section className="hero">
        <span className="badge">
          <span className="dot" />
          MongoDB · {data?.seasons?.length || "…"} sezona u bazi
        </span>
        <h1>
          Sva povijest Formule&nbsp;1<br />
          na jednom mjestu.
        </h1>
        <p>
          Pretraži vozače, konstruktore, kalendare i rezultate od 1950. do
          danas. Spoji se i označi favorite — sve agregirano izravno iz
          MongoDB nerelacijske baze.
        </p>
      </section>

      {err && <div className="alert">{err}</div>}
      {!data && !err && <Spinner />}

      {data && (
        <>
          <h2>Sažetak baze</h2>
          <div className="grid grid-4">
            <div className="stat">
              <div className="icon">
                <FaCalendarAlt />
              </div>
              <div className="label">Sezona</div>
              <div className="value">{data.seasons.length}</div>
            </div>
            <div className="stat">
              <div className="icon">
                <FaFlagCheckered />
              </div>
              <div className="label">Utrka</div>
              <div className="value">{data.races.toLocaleString("hr-HR")}</div>
            </div>
            <div className="stat">
              <div className="icon">
                <FaUsers />
              </div>
              <div className="label">Vozača</div>
              <div className="value">{data.drivers.toLocaleString("hr-HR")}</div>
            </div>
            <div className="stat">
              <div className="icon">
                <FaIndustry />
              </div>
              <div className="label">Konstruktora</div>
              <div className="value">{data.constructors}</div>
            </div>
          </div>

          <div className="row-between" style={{ marginTop: 36 }}>
            <h2 style={{ margin: 0 }}>Brzi pristup</h2>
          </div>
          <div className="grid grid-3" style={{ marginTop: 14 }}>
            <Link to="/seasons" className="card">
              <h3>
                <FaCalendarAlt style={{ marginRight: 6 }} /> Sezone
              </h3>
              <p className="muted" style={{ margin: 0 }}>
                Pretraži kalendare i poredak po sezoni.
              </p>
              <div
                style={{
                  marginTop: 14,
                  color: "var(--accent-2)",
                  fontSize: 13,
                  fontWeight: 600,
                  display: "inline-flex",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                Otvori <FaArrowRight size={11} />
              </div>
            </Link>
            <Link to="/drivers" className="card">
              <h3>
                <FaTrophy style={{ marginRight: 6 }} /> Vozači
              </h3>
              <p className="muted" style={{ margin: 0 }}>
                Profili s pobjedama, postoljima i prosječnom pozicijom.
              </p>
              <div
                style={{
                  marginTop: 14,
                  color: "var(--accent-2)",
                  fontSize: 13,
                  fontWeight: 600,
                  display: "inline-flex",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                Pregledaj <FaArrowRight size={11} />
              </div>
            </Link>
            <Link to="/analytics" className="card">
              <h3>
                <FaChartBar style={{ marginRight: 6 }} /> Analitika
              </h3>
              <p className="muted" style={{ margin: 0 }}>
                Agregirani upiti: top pobjednici, grid vs cilj…
              </p>
              <div
                style={{
                  marginTop: 14,
                  color: "var(--accent-2)",
                  fontSize: 13,
                  fontWeight: 600,
                  display: "inline-flex",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                Istraži <FaArrowRight size={11} />
              </div>
            </Link>
          </div>

          {data.seasons.length > 0 && (
            <div style={{ marginTop: 40 }}>
              <h2>Sve sezone</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {data.seasons.map((s) => (
                  <Link key={s} to={`/seasons/${s}`} className="season-pill">
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
