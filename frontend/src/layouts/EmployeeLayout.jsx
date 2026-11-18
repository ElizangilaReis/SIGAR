import { Outlet } from "react-router-dom";

import EmployeeHeader from "../components/employee/Header/EmployeeHeader";
import EmployeeSidebar from "../components/employee/Sidebar/EmployeeSidebar";
import useShellMenu from "./useShellMenu";

import "../components/common/AppShell/AppShell.css";

export default function EmployeeLayout() {
    const menu = useShellMenu();

    return (
        <div className="shell">
            <EmployeeSidebar open={menu.open} onClose={menu.close} />

            <div className="shell-main">
                <EmployeeHeader menuOpen={menu.open} onMenuClick={menu.toggle} />

                <main className="shell-content layout-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
