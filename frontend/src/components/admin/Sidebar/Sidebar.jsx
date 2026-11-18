import {
    FaHome,
    FaUserGraduate,
    FaUsers,
    FaFileAlt,
    FaMoneyBillWave,
    FaChartBar,
    FaCog,
    FaExternalLinkAlt,
} from "react-icons/fa";

import AppSidebar from "../../common/AppShell/AppSidebar";
import { logout } from "../../../services/auth";

const sections = [
    {
        items: [{ to: "/admin", label: "Dashboard", icon: <FaHome />, end: true }],
    },
    {
        title: "Gestão académica",
        items: [
            { to: "/admin/students", label: "Estudantes", icon: <FaUserGraduate /> },
            { to: "/admin/employees", label: "Funcionários", icon: <FaUsers /> },
        ],
    },
    {
        title: "Serviços",
        items: [
            { to: "/admin/documents", label: "Documentos", icon: <FaFileAlt /> },
            { to: "/admin/payments", label: "Pagamentos", icon: <FaMoneyBillWave /> },
        ],
    },
    {
        title: "Sistema",
        items: [
            { to: "/admin/reports", label: "Relatórios", icon: <FaChartBar /> },
            { to: "/admin/settings", label: "Configurações", icon: <FaCog /> },
        ],
    },
];

const links = [{ href: "/", label: "Ver site público", icon: <FaExternalLinkAlt /> }];

export default function Sidebar({ menuOpen, closeMenu }) {
    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppSidebar
            open={menuOpen}
            onClose={closeMenu}
            subtitle="Painel Administrativo"
            sections={sections}
            links={links}
            onLogout={handleLogout}
        />
    );
}
