import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";
import FavoriteButton from "./FavoriteButton.jsx";

export default function Drivers() {
  const [drivers, setDrivers] = useState(null);
  const [q, setQ] = useState("");

  const load = (query = "") => {
    setDrivers(null);
    api
      .get("/drivers", { params: { q: query } })
      .then((r) => setDrivers(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <h1>Vozači</h1>
      <p className="lead">Klikni na vozača za detaljni profil.</p>
      <div className="search-bar">
        <input
          type="search"
          placeholder="Pretraži po imenu, kodu ili nacionalnosti…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(q)}
        />
        <button className="btn" onClick={() => load(q)}>Traži</button>
      </div>

      {!drivers && <Spinner />}
      {drivers?.length === 0 && (
        <div className="empty">Nema rezultata.</div>
      )}
      {drivers?.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Br.</th>
              <th>Vozač</th>
              <th>Kod</th>
              <th>Nacionalnost</th>
              <th>Rođen</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d, i) => (
              <tr key={d.driverId}>
                <td>{i + 1}</td>
                <td>
                  <Link to={`/drivers/${d.driverId}`}>
                    {d.givenName} {d.familyName}
                  </Link>
                </td>
                <td>{d.code || "—"}</td>
                <td>{d.nationality}</td>
                <td>{d.dateOfBirth}</td>
                <td>
                  <FavoriteButton
                    type="driver"
                    refId={d.driverId}
                    label={`${d.givenName} ${d.familyName}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
