import AppHeader from "../../common/AppShell/AppHeader";
import { getUser, logout } from "../../../services/auth";

export default function EmployeeHeader({ menuOpen, onMenuClick }) {
    const user = getUser();

    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppHeader
            title="Painel do Funcionário"
            subtitle={`Bem-vindo(a), ${user?.name || ""}`}
            userName={user?.name}
            roleLabel="Funcionário"
            menuOpen={menuOpen}
            onMenuClick={onMenuClick}
            notifications={{ variant: "staff" }}
            onLogout={handleLogout}
        />
    );
}
