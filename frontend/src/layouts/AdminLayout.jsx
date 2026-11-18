import { Outlet } from "react-router-dom";

import Header from "../components/admin/Header/Header";
import Sidebar from "../components/admin/Sidebar/Sidebar";
import useShellMenu from "./useShellMenu";

import "../components/common/AppShell/AppShell.css";

export default function AdminLayout() {
    const menu = useShellMenu();

    return (
        <div className="shell">
            <Sidebar menuOpen={menu.open} closeMenu={menu.close} />

            <div className="shell-main">
                <Header menuOpen={menu.open} toggleMenu={menu.toggle} />

                <main className="shell-content admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
