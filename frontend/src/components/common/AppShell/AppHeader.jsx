import { FaBars, FaSignOutAlt } from "react-icons/fa";

import NotificationBell from "./NotificationBell";
import "./AppShell.css";

function initials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    const first = parts[0][0];
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
}

/*
 * Barra superior partilhada pelos três perfis.
 * notifications: { variant: "student" | "staff", allHref?: string } ou null
 */
export default function AppHeader({
    title,
    subtitle,
    userName,
    roleLabel,
    menuOpen,
    onMenuClick,
    notifications = null,
    onLogout,
}) {
    return (
        <header className="shell-header">
            <button
                type="button"
                className="shell-header__menu"
                onClick={onMenuClick}
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={menuOpen}
                aria-controls="shell-sidebar"
            >
                <FaBars />
            </button>

            <div className="shell-header__titles">
                <p className="shell-header__title">{title}</p>
                {subtitle && (
                    <p className="shell-header__subtitle">{subtitle}</p>
                )}
            </div>

            <div className="shell-header__actions">
                {notifications && (
                    <NotificationBell
                        variant={notifications.variant}
                        allHref={notifications.allHref}
                    />
                )}

                <div className="shell-user" title={userName}>
                    <span className="shell-user__avatar" aria-hidden="true">
                        {initials(userName)}
                    </span>
                    <span className="shell-user__text">
                        <strong>{userName}</strong>
                        <small>{roleLabel}</small>
                    </span>
                </div>

                {onLogout && (
                    <button
                        type="button"
                        className="shell-header__logout"
                        onClick={onLogout}
                        aria-label="Terminar sessão"
                        title="Terminar sessão"
                    >
                        <FaSignOutAlt />
                        <span>Sair</span>
                    </button>
                )}
            </div>
        </header>
    );
}
