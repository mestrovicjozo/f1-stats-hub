import { useEffect, useState } from "react";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";
import FavoriteButton from "./FavoriteButton.jsx";

export default function Constructors() {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");

  const load = (query = "") => {
    setItems(null);
    api.get("/constructors", { params: { q: query } }).then((r) => setItems(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <h1>Konstruktori</h1>
      <p className="lead">Timovi koji su sudjelovali u sezonama u bazi.</p>
      <div className="search-bar">
        <input
          type="search"
          placeholder="Pretraži…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(q)}
        />
        <button className="btn" onClick={() => load(q)}>Traži</button>
      </div>

      {!items && <Spinner />}
      {items?.length === 0 && <div className="empty">Nema rezultata.</div>}
      {items?.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Br.</th>
              <th>Naziv</th>
              <th>Nacionalnost</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c, i) => (
              <tr key={c.constructorId}>
                <td>{i + 1}</td>
                <td>{c.name}</td>
                <td>{c.nationality}</td>
                <td>
                  <FavoriteButton
                    type="constructor"
                    refId={c.constructorId}
                    label={c.name}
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
