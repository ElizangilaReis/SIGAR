import "./StatCard.css";

export default function StatCard({ title, value, subtitle, icon }) {
    return (
        <div className="stat-card">
            {icon && (
                <div className="stat-icon" aria-hidden="true">
                    {icon}
                </div>
            )}

            <div className="stat-info">
                <p className="stat-title">{title}</p>
                <p className="stat-value">{value}</p>
                {subtitle && <p className="stat-subtitle">{subtitle}</p>}
            </div>
        </div>
    );
}
