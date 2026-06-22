import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";

export default function RaceDetail() {
  const { season, round } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setData(null);
    setErr("");
    api
      .get(`/seasons/${season}/races/${round}`)
      .then((r) => setData(r.data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [season, round]);

  if (err) return <div className="alert">{err}</div>;
  if (!data) return <Spinner />;
  const { race, results } = data;

  return (
    <>
      <h1>
        {race.raceName} <span className="season-pill">{race.season} · R{race.round}</span>
      </h1>
      <p className="lead">
        {race.circuit?.circuitName} — {race.circuit?.locality},{" "}
        {race.circuit?.country} · {race.date}
      </p>

      {results.length === 0 ? (
        <div className="empty">Nema rezultata.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Vozač</th>
              <th>Tim</th>
              <th>Grid</th>
              <th>Krugovi</th>
              <th>Status</th>
              <th>Bodovi</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r._id}>
                <td className="pos">{r.positionText}</td>
                <td>
                  {r.driver ? (
                    <Link to={`/drivers/${r.driverId}`}>
                      {r.driver.givenName} {r.driver.familyName}
                    </Link>
                  ) : (
                    r.driverId
                  )}
                </td>
                <td>{r.constructor?.name || r.constructorId}</td>
                <td>{r.grid ?? "—"}</td>
                <td>{r.laps}</td>
                <td style={{ color: "var(--muted)" }}>{r.status}</td>
                <td>
                  <strong>{r.points}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
