import AppHeader from "../../common/AppShell/AppHeader";
import { getUser, logout } from "../../../services/auth";

export default function StudentHeader({ menuOpen, onMenuClick }) {
    const user = getUser();

    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppHeader
            title="Painel do Estudante"
            subtitle={`Bem-vindo(a), ${user?.name || ""}`}
            userName={user?.name}
            roleLabel="Estudante"
            menuOpen={menuOpen}
            onMenuClick={onMenuClick}
            notifications={{ variant: "student", allHref: "/dashboard/notifications" }}
            onLogout={handleLogout}
        />
    );
}
