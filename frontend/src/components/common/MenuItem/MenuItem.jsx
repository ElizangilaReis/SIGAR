import { NavLink } from "react-router-dom";
import "./MenuItem.css";

export default function MenuItem({ to, icon, end = false, onClick, children }) {
    return (
        <NavLink
            to={to}
            end={end}
            onClick={onClick}
            className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
            }
        >
            {icon && (
                <span className="menu-icon" aria-hidden="true">
                    {icon}
                </span>
            )}
            <span className="menu-label">{children}</span>
        </NavLink>
    );
}
