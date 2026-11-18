import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/*
 * Estado do menu lateral nos três painéis (admin, funcionário, estudante).
 * Abaixo de SHELL_BREAKPOINT o menu passa a gaveta (drawer):
 *  - fecha ao mudar de página, com a tecla Esc e ao voltar ao ecrã largo;
 *  - bloqueia o scroll da página enquanto está aberto.
 * Manter o valor igual ao @media de components/common/AppShell/AppShell.css.
 */
export const SHELL_BREAKPOINT = 1100;

export default function useShellMenu() {
    const location = useLocation();
    const [open, setOpen] = useState(false);
    const [path, setPath] = useState(location.pathname);

    // Fecha o menu quando a rota muda (padrão recomendado pelo React,
    // sem setState dentro de useEffect).
    if (path !== location.pathname) {
        setPath(location.pathname);
        setOpen(false);
    }

    const close = useCallback(() => setOpen(false), []);
    const toggle = useCallback(() => setOpen((value) => !value), []);

    useEffect(() => {
        if (!open) return undefined;

        const desktop = window.matchMedia(
            `(min-width: ${SHELL_BREAKPOINT + 1}px)`
        );

        function onKeyDown(event) {
            if (event.key === "Escape") setOpen(false);
        }

        function onResize(event) {
            if (event.matches) setOpen(false);
        }

        document.addEventListener("keydown", onKeyDown);
        desktop.addEventListener("change", onResize);
        document.body.classList.add("shell-locked");

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            desktop.removeEventListener("change", onResize);
            document.body.classList.remove("shell-locked");
        };
    }, [open]);

    return { open, close, toggle };
}
