import { useEffect, useState } from "react";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";

export default function Analytics() {
  const [winners, setWinners] = useState(null);
  const [grid, setGrid] = useState(null);
  const [byNation, setByNation] = useState(null);
  const [season, setSeason] = useState("");
  const [seasons, setSeasons] = useState([]);

  useEffect(() => {
    api.get("/seasons/seasons").then((r) => {
      setSeasons(r.data);
      if (r.data.length > 0) setSeason(String(r.data[0]));
    });
    api.get("/analytics/top-winners").then((r) => setWinners(r.data));
    api.get("/analytics/grid-vs-finish").then((r) => setGrid(r.data));
  }, []);

  useEffect(() => {
    if (!season) return;
    setByNation(null);
    api
      .get("/analytics/points-by-nationality", { params: { season } })
      .then((r) => setByNation(r.data));
  }, [season]);

  const maxWins = winners?.[0]?.wins || 1;
  const maxNationPoints = byNation?.[0]?.points || 1;

  return (
    <>
      <h1>Analitika</h1>
      <p className="lead">
        Agregirani upiti nad <code>results</code> kolekcijom (MongoDB
        aggregation pipeline).
      </p>

      <div className="grid grid-2">
        <div className="card">
          <h3>Top vozači po pobjedama (svih vremena)</h3>
          {!winners && <Spinner />}
          {winners?.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {winners.map((w) => (
                <div key={w.driverId} className="bar-row">
                  <div className="bar-label">
                    <span>
                      {w.driver
                        ? `${w.driver.givenName} ${w.driver.familyName}`
                        : w.driverId}
                    </span>
                    <strong>{w.wins}</strong>
                  </div>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${(w.wins / maxWins) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3>
            Bodovi po nacionalnosti{" "}
            {seasons.length > 0 && (
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                style={{ width: "auto", marginLeft: 8 }}
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
          </h3>
          {!byNation && <Spinner />}
          {byNation?.length === 0 && <div className="empty">Nema podataka.</div>}
          {byNation?.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {byNation.slice(0, 10).map((n) => (
                <div key={n.nationality} className="bar-row">
                  <div className="bar-label">
                    <span>
                      {n.nationality}{" "}
                      <span className="muted" style={{ fontSize: 12 }}>
                        ({n.driversCount} voz.)
                      </span>
                    </span>
                    <strong>{n.points}</strong>
                  </div>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(n.points / maxNationPoints) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Grid vs prosječna pozicija na cilju</h3>
        {!grid && <Spinner />}
        {grid?.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Grid</th>
                <th>Prosj. cilj</th>
                <th>Uzoraka</th>
                <th>Distribucija</th>
              </tr>
            </thead>
            <tbody>
              {grid.map((r) => (
                <tr key={r.grid}>
                  <td className="mono">{r.grid}</td>
                  <td>
                    <strong>{r.avgFinish}</strong>
                  </td>
                  <td className="muted">{r.samples}</td>
                  <td>
                    <div className="bar" style={{ width: 180 }}>
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.min((r.avgFinish / 20) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
