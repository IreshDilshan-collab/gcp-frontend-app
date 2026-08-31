import "./App.css";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import CreateArticle from "./pages/CreateArticle";
import MyArticles from "./pages/MyArticles";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* =====================================================
            PUBLIC ROUTE
        ===================================================== */}

        <Route
          path="/"
          element={<Landing />}
        />

        {/* =====================================================
            PROTECTED ROUTES
        ===================================================== */}

        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/create-article"
            element={<CreateArticle />}
          />

          <Route
            path="/my-articles"
            element={<MyArticles />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;