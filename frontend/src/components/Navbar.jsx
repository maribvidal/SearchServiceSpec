import { Globe, PlusCircle, KeyRound } from 'lucide-react';
import LinkButton from './LinkButton';
import LogoutButton from './LogoutButton';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-links">
        <LinkButton location="/" buttonId="missitios" buttonText="Mis sitios" icon={Globe} />
        <LinkButton
          location="/registrarsitio"
          buttonId="registrarsitio"
          buttonText="Registrar sitio"
          icon={PlusCircle}
        />
        <LinkButton location="/micuenta" buttonId="micuenta" buttonText="Mi cuenta" icon={KeyRound} />
      </div>
      <div>
        <LogoutButton />
      </div>
    </nav>
  );
}

export default Navbar;
