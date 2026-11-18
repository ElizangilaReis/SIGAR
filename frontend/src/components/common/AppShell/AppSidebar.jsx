import { useEffect, useRef } from "react";
import { FaSignOutAlt, FaTimes } from "react-icons/fa";

import MenuItem from "../MenuItem/MenuItem";
import "./AppShell.css";

/*
 * Menu lateral partilhado pelos três perfis.
 * Ecrã largo: fixo à esquerda. Até 1100px: gaveta que desliza por cima do conteúdo.
 *
 * sections = [{ title?: string, items: [{ to, label, icon, end? }] }]
 * links    = [{ href, label, icon }]  (ligações no rodapé, ex.: site público)
 */
export default function AppSidebar({
    open,
    onClose,
    title = "SIGAR",
    subtitle,
    sections = [],
    links = [],
    onLogout,
}) {
    const closeRef = useRef(null);

    // Ao abrir a gaveta, o foco vai para o botão de fechar (teclado e leitores de ecrã).
    useEffect(() => {
        if (open) closeRef.current?.focus();
    }, [open]);

    return (
        <>
            <div
                className={`shell-overlay ${open ? "is-visible" : ""}`}
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                id="shell-sidebar"
                className={`shell-sidebar ${open ? "is-open" : ""}`}
                aria-label="Menu principal"
            >
                <div className="shell-sidebar__brand">
                    <div className="shell-sidebar__logo" aria-hidden="true">
                        S
                    </div>

                    <div className="shell-sidebar__brand-text">
                        <strong>{title}</strong>
                        {subtitle && <span>{subtitle}</span>}
                    </div>

                    <button
                        ref={closeRef}
                        type="button"
                        className="shell-sidebar__close"
                        onClick={onClose}
                        aria-label="Fechar menu"
                    >
                        <FaTimes />
                    </button>
                </div>

                <nav className="shell-sidebar__nav">
                    {sections.map((section, index) => (
                        <div
                            className="shell-sidebar__section"
                            key={section.title || index}
                        >
                            {section.title && (
                                <p className="shell-sidebar__title">
                                    {section.title}
                                </p>
                            )}

                            {section.items.map((item) => (
                                <MenuItem
                                    key={item.to}
                                    to={item.to}
                                    icon={item.icon}
                                    end={item.end}
                                    onClick={onClose}
                                >
                                    {item.label}
                                </MenuItem>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="shell-sidebar__footer">
                    {links.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="shell-sidebar__link"
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </a>
                    ))}

                    {onLogout && (
                        <button
                            type="button"
                            className="shell-sidebar__logout"
                            onClick={onLogout}
                        >
                            <FaSignOutAlt />
                            <span>Terminar sessão</span>
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}
