import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";
import FavoriteButton from "./FavoriteButton.jsx";

export default function DriverDetail() {
  const { driverId } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setData(null);
    setErr("");
    api
      .get(`/drivers/${driverId}`)
      .then((r) => setData(r.data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [driverId]);

  if (err) return <div className="alert">{err}</div>;
  if (!data) return <Spinner />;
  const { driver, stats, recent } = data;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>
          {driver.givenName} {driver.familyName}{" "}
          {driver.code && <span className="season-pill">{driver.code}</span>}
        </h1>
        <FavoriteButton
          type="driver"
          refId={driver.driverId}
          label={`${driver.givenName} ${driver.familyName}`}
        />
      </div>
      <p className="lead">
        {driver.nationality} · rođen {driver.dateOfBirth}{" "}
        {driver.url && (
          <a href={driver.url} target="_blank" rel="noreferrer">
            (Wikipedia)
          </a>
        )}
      </p>

      {stats && (
        <div className="grid grid-4" style={{ marginBottom: 30 }}>
          <div className="stat">
            <div className="label">Sezona</div>
            <div className="value">{stats.seasonsCount}</div>
          </div>
          <div className="stat">
            <div className="label">Starta</div>
            <div className="value">{stats.starts}</div>
          </div>
          <div className="stat">
            <div className="label">Pobjeda</div>
            <div className="value" style={{ color: "var(--gold)" }}>
              {stats.wins}
            </div>
          </div>
          <div className="stat">
            <div className="label">Postolja</div>
            <div className="value">{stats.podiums}</div>
          </div>
          <div className="stat">
            <div className="label">Ukupno bodova</div>
            <div className="value">{stats.points}</div>
          </div>
          <div className="stat">
            <div className="label">Prosj. pozicija</div>
            <div className="value">{stats.avgPosition ?? "—"}</div>
          </div>
        </div>
      )}

      <h2>Nedavni rezultati</h2>
      {recent.length === 0 ? (
        <div className="empty">Nema rezultata.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Sezona</th>
              <th>Utrka</th>
              <th>Grid</th>
              <th>Cilj</th>
              <th>Bodovi</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r._id}>
                <td>{r.season}</td>
                <td>
                  <Link to={`/seasons/${r.season}/races/${r.round}`}>
                    {r.race?.raceName || `R${r.round}`}
                  </Link>
                </td>
                <td>{r.grid ?? "—"}</td>
                <td className="pos">{r.positionText}</td>
                <td>{r.points}</td>
                <td style={{ color: "var(--muted)" }}>{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
