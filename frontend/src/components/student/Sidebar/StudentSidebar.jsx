import {
    FaHome,
    FaBell,
    FaClipboardList,
    FaFileMedical,
    FaFolderOpen,
    FaMoneyBillWave,
    FaUser,
    FaCog,
} from "react-icons/fa";

import AppSidebar from "../../common/AppShell/AppSidebar";
import { logout } from "../../../services/auth";

const sections = [
    {
        items: [
            { to: "/dashboard", label: "Dashboard", icon: <FaHome />, end: true },
            { to: "/dashboard/notifications", label: "Notificações", icon: <FaBell /> },
        ],
    },
    {
        title: "Serviços",
        items: [
            { to: "/dashboard/documents", label: "Solicitar documento", icon: <FaFileMedical /> },
            { to: "/dashboard/requests", label: "Meus pedidos", icon: <FaClipboardList /> },
            { to: "/dashboard/payments", label: "Pagamentos", icon: <FaMoneyBillWave /> },
            { to: "/dashboard/my-documents", label: "Meus documentos", icon: <FaFolderOpen /> },
        ],
    },
    {
        title: "Conta",
        items: [
            { to: "/dashboard/profile", label: "Perfil", icon: <FaUser /> },
            { to: "/dashboard/settings", label: "Configurações", icon: <FaCog /> },
        ],
    },
];

export default function StudentSidebar({ open, onClose }) {
    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppSidebar
            open={open}
            onClose={onClose}
            subtitle="Área do Estudante"
            sections={sections}
            onLogout={handleLogout}
        />
    );
}
