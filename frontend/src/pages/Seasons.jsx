import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import Spinner from "../components/Spinner.jsx";

export default function Seasons() {
  const [seasons, setSeasons] = useState(null);

  useEffect(() => {
    api.get("/seasons/seasons").then((r) => setSeasons(r.data));
  }, []);

  if (!seasons) return <Spinner />;

  return (
    <>
      <h1>Sezone</h1>
      <p className="lead">Odaberi sezonu za kalendar i poredak.</p>
      <div className="grid grid-4">
        {seasons.map((s) => (
          <Link key={s} to={`/seasons/${s}`} className="season-card">
            <div className="year">{s}</div>
            <div className="sub">F1 sezona</div>
          </Link>
        ))}
      </div>
    </>
  );
}
