import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaStar, FaRegStar } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  addFavorite,
  removeFavorite,
  fetchFavorites,
} from "../features/favorites/favoritesSlice.js";

export default function FavoriteButton({ type, refId, label }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.favorites);
  const existing = items.find((f) => f.type === type && f.refId === refId);

  useEffect(() => {
    if (user && items.length === 0) dispatch(fetchFavorites());
  }, [user, items.length, dispatch]);

  if (!user) return null;

  const toggle = () => {
    if (existing) {
      dispatch(removeFavorite(existing._id))
        .unwrap()
        .then(() => toast.info("Maknuto iz favorita"))
        .catch((m) => toast.error(m));
    } else {
      dispatch(addFavorite({ type, refId, label }))
        .unwrap()
        .then(() => toast.success("Dodano u favorite"))
        .catch((m) => toast.error(m));
    }
  };

  return (
    <button
      className={`fav-btn${existing ? " active" : ""}`}
      onClick={toggle}
      title={existing ? "Ukloni iz favorita" : "Dodaj u favorite"}
    >
      {existing ? <FaStar /> : <FaRegStar />}
    </button>
  );
}
