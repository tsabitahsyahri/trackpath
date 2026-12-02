type ProgressProps = {
    label: string;
    value: number;
    color?: string;
};

export default function Progress({
    label,
    value,
    color = "purple",
}: ProgressProps) {
    return (
        <div className="progress-row">
        <div>
            <span>{label}</span>
            <b>{value}%</b>
        </div>
        <div className="progress-track">
            <i className={color} style={{ width: `${value}%` }} />
        </div>
        </div>
    );
}