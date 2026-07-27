import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Inscription from "./pages/Inscription";
import BoiteMail from "./pages/BoiteMail";
import NouvelEmail from "./pages/NouvelEmail";
import Layout from "./components/Layout";
import RouteProtegee from "./components/RouteProtegee";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/inscription" element={<Inscription />} />
      <Route
        path="/"
        element={
          <RouteProtegee>
            <Layout>
              <BoiteMail />
            </Layout>
          </RouteProtegee>
        }
      />
      <Route
        path="/nouveau"
        element={
          <RouteProtegee>
            <Layout>
              <NouvelEmail />
            </Layout>
          </RouteProtegee>
        }
      />
    </Routes>
  );
}

export default App;