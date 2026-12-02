import { Icon } from "./Shared";

type StatCardProps = {
    icon: string;
    color: string;
    label: string;
    value: string;
    detail: string;
};

export default function StatCard({
    icon,
    color,
    label,
    value,
    detail,
}: StatCardProps) {
    return (
        <div className="stat-card">
        <div className={`stat-icon ${color}`}>
            <Icon name={icon} />
        </div>
        <div>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{detail}</small>
        </div>
        </div>
    );
}