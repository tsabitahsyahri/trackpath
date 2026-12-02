import { Icon } from "./Shared";

type CardHeadProps = {
    title: string;
    subtitle?: string;
    action?: string;
    onClick?: () => void;
};

export default function CardHead({
    title,
    subtitle,
    action,
    onClick,
    }: CardHeadProps) {
    return (
        <div className="card-head">
        <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
        </div>
        {action && (
            <button type="button" onClick={onClick}>
            {action} <Icon name="chevron" size={15} />
            </button>
        )}
        </div>
    );
}