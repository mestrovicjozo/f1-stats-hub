import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Header from "./components/Header.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Drivers from "./pages/Drivers.jsx";
import DriverDetail from "./pages/DriverDetail.jsx";
import Constructors from "./pages/Constructors.jsx";
import Seasons from "./pages/Seasons.jsx";
import SeasonDetail from "./pages/SeasonDetail.jsx";
import RaceDetail from "./pages/RaceDetail.jsx";
import Favorites from "./pages/Favorites.jsx";
import Analytics from "./pages/Analytics.jsx";

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/seasons" element={<Seasons />} />
          <Route path="/seasons/:season" element={<SeasonDetail />} />
          <Route path="/seasons/:season/races/:round" element={<RaceDetail />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/drivers/:driverId" element={<DriverDetail />} />
          <Route path="/constructors" element={<Constructors />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route
            path="/favorites"
            element={
              <PrivateRoute>
                <Favorites />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
      <ToastContainer position="bottom-right" autoClose={2500} />
    </>
  );
}
