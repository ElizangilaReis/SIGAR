import {
    FaHome,
    FaClipboardList,
    FaMoneyBillWave,
    FaFileSignature,
    FaChartBar,
    FaUser,
    FaCog,
} from "react-icons/fa";

import AppSidebar from "../../common/AppShell/AppSidebar";
import { logout } from "../../../services/auth";

const sections = [
    {
        items: [{ to: "/employee", label: "Dashboard", icon: <FaHome />, end: true }],
    },
    {
        title: "Atendimento",
        items: [
            { to: "/employee/requests", label: "Pedidos", icon: <FaClipboardList /> },
            { to: "/employee/payments", label: "Pagamentos", icon: <FaMoneyBillWave /> },
            { to: "/employee/documents", label: "Documentos prontos", icon: <FaFileSignature /> },
            { to: "/employee/reports", label: "Relatórios", icon: <FaChartBar /> },
        ],
    },
    {
        title: "Conta",
        items: [
            { to: "/employee/profile", label: "Perfil", icon: <FaUser /> },
            //{ to: "/employee/settings", label: "Configurações", icon: <FaCog /> },
        ],
    },
];

export default function EmployeeSidebar({ open, onClose }) {
    async function handleLogout() {
        await logout();
        window.location.href = "/login";
    }

    return (
        <AppSidebar
            open={open}
            onClose={onClose}
            subtitle="Área do Funcionário"
            sections={sections}
            onLogout={handleLogout}
        />
    );
}
