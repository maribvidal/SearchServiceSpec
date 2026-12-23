import './App.css'

import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom'
import { useAuth0 } from "@auth0/auth0-react";
import { setupAuthInterceptor } from './services/api.js';
import { Search } from 'lucide-react';

import Navbar from './components/Navbar.jsx'
import MisSitios from './pages/MisSitios/MisSitios.jsx'
import MiCuentaPage from './pages/MiCuenta/MiCuentaPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegistrarSitioPage from './pages/RegistrarSitio/RegistrarSitioPage.jsx'
import CapturasPage from './pages/Capturas/CapturasPage.jsx';
import MonitorearAccesoPage from './pages/Monitoreo/MonitorearAccesoPage.jsx';
import { getCurrentUser, createUser } from './services/UsersService.js'
import LandingPage from './components/LandingPage.jsx';
import PlaygroundPage from './pages/Playground/PlaygroundPage.jsx';
import LoadingState from './components/LoadingState.jsx';

function App() {
  const [loggedUserId, setLoggedUserId] = useState('')

  // Para cuestiones relacionadas con la autenticación
  const {
    isLoading,
    isAuthenticated,
    loginWithRedirect: login, // Starts the login flow
    user, // User profile
    getAccessTokenSilently,
  } = useAuth0();

  useEffect(() => {
    setupAuthInterceptor(getAccessTokenSilently);
  }, [getAccessTokenSilently]);

  const location = useLocation();

  const isDecember = new Date().getMonth() === 11;

  const signup = () => {
      login({ authorizationParams: { screen_hint: "signup" } });
    }

  {/* Prestarle atención a la variable isAuthenticated */}
  useEffect(() => {
    async function syncUser() {
      if (!isAuthenticated || !user?.email) return;

      try {
        const existingUser = await getCurrentUser();

        if (existingUser?._id) {
          setLoggedUserId(existingUser._id);
        } else {
          const createdUser = await createUser(user.name, user.email);
          setLoggedUserId(createdUser._id);
        }
      } catch (error) {
        console.log(error);
      }
    }
    syncUser();
  }, [isAuthenticated, user]);

    if (isLoading) {
    return (
      <LoadingState
        fullScreen
        title="Iniciando sesión..."
        subtitle="Verificando tu autenticación con Auth0."
      />
    );
  }

  return (
    <div className="app-container">
 <header className="app-header">
        <h1 className="brand-title">
          <span className="brand-logo-icon">
            <Search size={22} color="#3b82f6" />
            {isDecember && (
              <svg
                className="santa-hat"
                viewBox="0 0 32 26"
                width="20"
                height="16"
                aria-hidden="true"
              >
                {/* Cuerpo rojo del gorro */}
                <path
                  d="M5 17 C7 6, 17 2, 26 7 C22 10, 22 14, 23 17 Z"
                  fill="#ef4444"
                />
                {/* Borde blanco */}
                <rect x="3" y="16" width="21" height="5" rx="2.5" fill="#f8fafc" />
                {/* Pompón */}
                <circle cx="27" cy="7.5" r="3" fill="#f8fafc" />
              </svg>
            )}
          </span>
          Search Service Spec
          <span className="brand-badge">Dev</span>
        </h1>
      </header>

      {isAuthenticated ? (
        <>
          <Navbar />
          <p className="welcome-text">¡Bienvenido de nuevo, {user.name}!</p>
          <main key={location.pathname} className="page-transition">
            <Routes>
              <Route path="/" element={<MisSitios userId={loggedUserId} />} />
              <Route path="/registrarsitio" element={<RegistrarSitioPage/>} />
              <Route path="/micuenta" element={<MiCuentaPage userId={loggedUserId} />} />
              <Route path="/sitios/:siteId/capturas" element={<CapturasPage />} />
              <Route path="/sitios/:siteId/monitoreo" element={<MonitorearAccesoPage />} />
              <Route path="/playground" element={<PlaygroundPage userId={loggedUserId} />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </>
      ) : (
        <div className="card auth-hero">
          <LandingPage onLogin={login} onSignup={signup} />
        </div>
      )}
    </div>
  );
}

export default App