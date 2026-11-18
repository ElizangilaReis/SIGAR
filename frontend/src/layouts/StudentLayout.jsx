import { Outlet } from "react-router-dom";

import StudentHeader from "../components/student/Header/StudentHeader";
import StudentSidebar from "../components/student/Sidebar/StudentSidebar";
import useShellMenu from "./useShellMenu";

import "../components/common/AppShell/AppShell.css";

export default function StudentLayout() {
    const menu = useShellMenu();

    return (
        <div className="shell">
            <StudentSidebar open={menu.open} onClose={menu.close} />

            <div className="shell-main">
                <StudentHeader menuOpen={menu.open} onMenuClick={menu.toggle} />

                <main className="shell-content layout-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
