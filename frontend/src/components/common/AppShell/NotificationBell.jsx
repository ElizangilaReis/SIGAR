import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaBell } from "react-icons/fa";

import notificationService from "../../../services/notificationService";
import "./AppShell.css";
import notify from "../../../utils/notify";

/*
 * Sino de notificações com lista suspensa.
 * variant "student": rotas /student/notifications
 * variant "staff":   rotas /notifications (administrador e funcionário)
 */
const sources = {
    student: {
        list: () => notificationService.getAll(),
        read: (id) => notificationService.markAsRead(id),
        readAll: null,
    },
    staff: {
        list: () => notificationService.getNotifications(),
        read: (id) => notificationService.markNotificationAsRead(id),
        readAll: () => notificationService.markAllAsRead(),
    },
};

function formatDate(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleString("pt-PT", {
              day: "2-digit",
              month: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
          });
}

export default function NotificationBell({ variant = "staff", allHref }) {
    const source = sources[variant] || sources.staff;
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const boxRef = useRef(null);

    const unread = items.filter((item) => !item.read).length;

    const load = useCallback(async () => {
        try {
            const list = await source.list();
            setItems(Array.isArray(list) ? list : []);
        } catch {
            setItems([]);
        }
    }, [source]);

    useEffect(() => {
        // Primeira leitura logo após montar e depois a cada 60 segundos.
        const first = setTimeout(load, 0);
        const timer = setInterval(load, 60000);
        return () => {
            clearTimeout(first);
            clearInterval(timer);
        };
    }, [load]);

    // Fecha ao clicar fora ou com Esc.
    useEffect(() => {
        if (!open) return undefined;

        function onPointer(event) {
            if (boxRef.current && !boxRef.current.contains(event.target)) {
                setOpen(false);
            }
        }

        function onKey(event) {
            if (event.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", onPointer);
        document.addEventListener("touchstart", onPointer);
        document.addEventListener("keydown", onKey);

        return () => {
            document.removeEventListener("mousedown", onPointer);
            document.removeEventListener("touchstart", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    async function handleRead(item) {
        if (item.read) return;
        try {
            await source.read(item.id);
        } catch (error) {
            notify.error(error, "Não foi possível concluir a operação.");
        } finally {
            load();
        }
    }

    async function handleReadAll() {
        try {
            if (source.readAll) {
                await source.readAll();
            } else {
                await Promise.all(
                    items
                        .filter((item) => !item.read)
                        .map((item) => source.read(item.id))
                );
            }
        } catch (error) {
            notify.error(error, "Não foi possível concluir a operação.");
        } finally {
            load();
        }
    }

    return (
        <div className="shell-bell" ref={boxRef}>
            <button
                type="button"
                className="shell-icon-btn"
                onClick={() => setOpen((value) => !value)}
                aria-label={
                    unread > 0
                        ? `Notificações: ${unread} por ler`
                        : "Notificações"
                }
                aria-expanded={open}
                aria-haspopup="true"
            >
                <FaBell />
                {unread > 0 && (
                    <span className="shell-bell__badge">
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="shell-bell__panel" role="dialog" aria-label="Notificações">
                    <div className="shell-bell__head">
                        <strong>Notificações</strong>
                        {unread > 0 && (
                            <button type="button" onClick={handleReadAll}>
                                Marcar todas como lidas
                            </button>
                        )}
                    </div>

                    <ul className="shell-bell__list">
                        {items.length === 0 && (
                            <li className="shell-bell__empty">
                                Sem notificações.
                            </li>
                        )}

                        {items.slice(0, 8).map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className={`shell-bell__item ${
                                        item.read ? "" : "is-unread"
                                    }`}
                                    onClick={() => handleRead(item)}
                                >
                                    <strong>{item.title}</strong>
                                    {item.message && <span>{item.message}</span>}
                                    <small>{formatDate(item.created_at)}</small>
                                </button>
                            </li>
                        ))}
                    </ul>

                    {allHref && (
                        <Link
                            to={allHref}
                            className="shell-bell__all"
                            onClick={() => setOpen(false)}
                        >
                            Ver todas
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
