import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AnnonceDetails from "./pages/AnnonceDetails";
import CreateAnnonce from "./pages/CreateAnnonce";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/annonces/1" />} />
        <Route path="/annonces/:id" element={<AnnonceDetails />} />
        <Route path="/annonces/create" element={<CreateAnnonce />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;