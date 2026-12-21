import { Route, Routes } from "react-router-dom";
import { Dashboard } from "./pages/Dashboard";
import { Workspace } from "./pages/Workspace";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/sessions/:id" element={<Workspace />} />
    </Routes>
  );
}
