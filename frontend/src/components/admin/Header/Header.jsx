import AppHeader from "../../common/AppShell/AppHeader";
import { logout, getUser } from "../../../services/auth";

export default function Header({ menuOpen, toggleMenu }) {
    const user = getUser();

    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppHeader
            title="Painel Administrativo"
            subtitle="Gestão de estudantes, documentos e pagamentos"
            userName={user?.name}
            roleLabel="Administrador"
            menuOpen={menuOpen}
            onMenuClick={toggleMenu}
            notifications={{ variant: "staff" }}
            onLogout={handleLogout}
        />
    );
}
