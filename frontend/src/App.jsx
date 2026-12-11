import './App.css'

import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom'
import { useAuth0 } from "@auth0/auth0-react";
import { setupAuthInterceptor } from './services/api.js';

import Navbar from './components/Navbar.jsx'
import MisSitios from './pages/MisSitios/MisSitios.jsx'
import MiCuentaPage from './pages/MiCuenta/MiCuentaPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegistrarSitioPage from './pages/RegistrarSitio/RegistrarSitioPage.jsx'
import CapturasPage from './pages/Capturas/CapturasPage.jsx';
import MonitorearAccesoPage from './pages/Monitoreo/MonitorearAccesoPage.jsx';
import { checkIfEmailIsBeingUsed, createUser } from './services/UsersService.js'

function App() {
  const [loggedUserId, setLoggedUserId] = useState('')

  // Para cuestiones relacionadas con la autenticación
  const {
    isLoading, // Loading state, the SDK needs to reach Auth0 on load
    isAuthenticated,
    loginWithRedirect: login, // Starts the login flow
    user, // User profile
    getAccessTokenSilently,
  } = useAuth0();

  useEffect(() => {
    setupAuthInterceptor(getAccessTokenSilently);
  }, [getAccessTokenSilently]);

  const signup = () => {
      login({ authorizationParams: { screen_hint: "signup" } });
    }

  {/* Prestarle atención a la variable isAuthenticated */}
  useEffect(() => {
      async function checkEmail() {
        if (!user?.email) return;

        // Revisar si existe el usuario
        if (user) {
          try {
            
            // Si el usuario se autenticó...
            if (isAuthenticated) {
              // Fijarse si es la primera vez que el usuario inicia sesión
              // en la página o no.
              const doesUserExist = await checkIfEmailIsBeingUsed(user.email);
              
              if (doesUserExist?._id) {
                setLoggedUserId((doesUserExist._id));
              } else {
                const createdUser = await createUser(user.name, user.email);
                setLoggedUserId(createdUser._id);
              }
            }
          } catch (error) {
            console.log(error)
          }
        }
      }
      checkEmail()
  }, [isAuthenticated, user])

  if (isLoading) return "Cargando...";

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Search Service Spec</h1>
      </header>

      {isAuthenticated ? (
        <>
          <Navbar />
          <p className="welcome-text">¡Bienvenido de nuevo, {user.name}!</p>
          <main>
            <Routes>
              <Route path="/" element={<MisSitios userId={loggedUserId} />} />
              <Route path="/registrarsitio" element={<RegistrarSitioPage userId={loggedUserId} />} />
              <Route path="/micuenta" element={<MiCuentaPage userId={loggedUserId} />} />
              <Route path="/sitios/:siteId/capturas" element={<CapturasPage />} />
              <Route path="/sitios/:siteId/monitoreo" element={<MonitorearAccesoPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </>
      ) : (
        <div className="card auth-hero">
          <h2>Administración de Búsquedas</h2>
          <p className="welcome-text">
            Iniciá sesión o creá una cuenta para registrar sitios, revisar capturas y obtener tu API Key.
          </p>
          <div className="auth-hero-actions">
            <button className="btn-primary" onClick={login}>Iniciar sesión</button>
            <button onClick={signup}>Registrar cuenta</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App