import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";

export default function SeasonDetail() {
  const { season } = useParams();
  const [races, setRaces] = useState(null);
  const [driverStandings, setDriverStandings] = useState(null);
  const [constructorStandings, setConstructorStandings] = useState(null);
  const [tab, setTab] = useState("races");

  useEffect(() => {
    setRaces(null);
    setDriverStandings(null);
    setConstructorStandings(null);
    api.get(`/seasons/${season}/races`).then((r) => setRaces(r.data));
    api
      .get(`/seasons/${season}/standings/drivers`)
      .then((r) => setDriverStandings(r.data));
    api
      .get(`/seasons/${season}/standings/constructors`)
      .then((r) => setConstructorStandings(r.data));
  }, [season]);

  return (
    <>
      <h1>Sezona {season}</h1>
      <div className="tabs">
        <button
          className={tab === "races" ? "active" : ""}
          onClick={() => setTab("races")}
        >
          Utrke
        </button>
        <button
          className={tab === "drivers" ? "active" : ""}
          onClick={() => setTab("drivers")}
        >
          Vozači
        </button>
        <button
          className={tab === "constructors" ? "active" : ""}
          onClick={() => setTab("constructors")}
        >
          Konstruktori
        </button>
      </div>

      {tab === "races" && (
        <>
          {!races && <Spinner />}
          {races?.length === 0 && <div className="empty">Nema utrka.</div>}
          {races?.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>Kolo</th>
                  <th>Utrka</th>
                  <th>Staza</th>
                  <th>Datum</th>
                </tr>
              </thead>
              <tbody>
                {races.map((r) => (
                  <tr key={r._id}>
                    <td>{r.round}</td>
                    <td>
                      <Link to={`/seasons/${season}/races/${r.round}`}>
                        {r.raceName}
                      </Link>
                    </td>
                    <td>
                      {r.circuit?.circuitName}{" "}
                      <span style={{ color: "var(--muted)" }}>
                        ({r.circuit?.locality}, {r.circuit?.country})
                      </span>
                    </td>
                    <td>{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab === "drivers" && (
        <>
          {!driverStandings && <Spinner />}
          {driverStandings?.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Vozač</th>
                  <th>Tim</th>
                  <th>Pobjeda</th>
                  <th>Postolja</th>
                  <th>Bodovi</th>
                </tr>
              </thead>
              <tbody>
                {driverStandings.map((r) => (
                  <tr key={r.driverId}>
                    <td className="pos">{r.position}</td>
                    <td>
                      {r.driver ? (
                        <Link to={`/drivers/${r.driverId}`}>
                          {r.driver.givenName} {r.driver.familyName}
                        </Link>
                      ) : (
                        r.driverId
                      )}
                    </td>
                    <td>{r.constructorId}</td>
                    <td>{r.wins}</td>
                    <td>{r.podiums}</td>
                    <td>
                      <strong>{r.points}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab === "constructors" && (
        <>
          {!constructorStandings && <Spinner />}
          {constructorStandings?.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Konstruktor</th>
                  <th>Pobjeda</th>
                  <th>Postolja</th>
                  <th>Bodovi</th>
                </tr>
              </thead>
              <tbody>
                {constructorStandings.map((r) => (
                  <tr key={r.constructorId}>
                    <td className="pos">{r.position}</td>
                    <td>{r.constructor?.name || r.constructorId}</td>
                    <td>{r.wins}</td>
                    <td>{r.podiums}</td>
                    <td>
                      <strong>{r.points}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}
