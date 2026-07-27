import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RouteProtegee from "./components/RouteProtegee";
import BoitesMail from "./pages/BoitesMail";
import Dashboard from "./pages/Dashboard";
import Domaines from "./pages/Domaines";
import Emails from "./pages/Emails";
import Journaux from "./pages/Journaux";
import Inscription from "./pages/Inscription";
import Login from "./pages/Login";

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
              <Dashboard />
            </Layout>
          </RouteProtegee>
        }
      />
      <Route
        path="/boites-mail"
        element={
          <RouteProtegee>
            <Layout>
              <BoitesMail />
            </Layout>
          </RouteProtegee>
        }
      />
      <Route
        path="/emails"
        element={
          <RouteProtegee>
            <Layout>
              <Emails />
            </Layout>
          </RouteProtegee>
        }
      />

<Route
        path="/domaines"
        element={
          <RouteProtegee>
            <Layout>
              <Domaines />
            </Layout>
          </RouteProtegee>
        }
      />

<Route
        path="/journaux"
        element={
          <RouteProtegee>
            <Layout>
              <Journaux />
            </Layout>
          </RouteProtegee>
        }
      />
    </Routes>
  );
}

export default App;