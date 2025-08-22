import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Main from "./components/Main.jsx";
import Taxonomy from "./components/Taxonomy.jsx";
import TaxonomyClassification from "./components/TaxonomyClassification.jsx";
import Weather from "./components/Weather.jsx";           // <-- add this
import "leaflet/dist/leaflet.css";


export default function App() {
  return (
    <BrowserRouter>
      <div className="page">
        <Header />
        <Routes>
          <Route path="/" element={<Main />} />
          <Route path="/taxonomy" element={<Taxonomy />} />
          <Route path="/taxonomy-classification" element={<TaxonomyClassification />} />
          <Route path="/weather" element={<Weather />} />   {/* <-- now resolves */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
