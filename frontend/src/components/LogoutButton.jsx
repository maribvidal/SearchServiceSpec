import { useAuth0 } from "@auth0/auth0-react";
import { LogOut } from "lucide-react";

function LogoutButton() {
    const { logout: auth0Logout } = useAuth0();
    const logout = () =>
        auth0Logout({ logoutParams: { returnTo: window.location.origin } });

    return (
        <button onClick={logout}>Cerrar sesión <LogOut size={16} /></button>
    )
}

export default LogoutButton;