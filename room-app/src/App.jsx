import { Routes, Route, Navigate } from "react-router-dom";
import Lobby from "./pages/lobby.jsx";
import Room from "./pages/room.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/lobby" />} />
      <Route path="/lobby" element={<Lobby />} />
      <Route path="/room/:roomId" element={<Room />} />
      <Route path="*" element={<Navigate to="/lobby" />} />
    </Routes>
  );
}
