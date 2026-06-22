import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaStar } from "react-icons/fa";
import {
  fetchFavorites,
  removeFavorite,
} from "../features/favorites/favoritesSlice.js";
import Spinner from "../components/Spinner.jsx";

export default function Favorites() {
  const dispatch = useDispatch();
  const { items, isLoading } = useSelector((s) => s.favorites);

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  if (isLoading && items.length === 0) return <Spinner />;

  return (
    <>
      <h1>
        <FaStar style={{ color: "var(--gold)" }} /> Moji favoriti
      </h1>
      {items.length === 0 ? (
        <div className="empty">
          Još nema favorita. Dodaj ih sa stranica Vozači ili Konstruktori.
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Tip</th>
              <th>Naziv</th>
              <th>Dodano</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((f) => (
              <tr key={f._id}>
                <td>
                  <span className="season-pill">
                    {f.type === "driver" ? "Vozač" : "Konstruktor"}
                  </span>
                </td>
                <td>
                  <Link
                    to={
                      f.type === "driver"
                        ? `/drivers/${f.refId}`
                        : `/constructors`
                    }
                  >
                    {f.label || f.refId}
                  </Link>
                </td>
                <td>{new Date(f.createdAt).toLocaleDateString("hr-HR")}</td>
                <td>
                  <button
                    className="btn small ghost"
                    onClick={() => dispatch(removeFavorite(f._id))}
                  >
                    Ukloni
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
