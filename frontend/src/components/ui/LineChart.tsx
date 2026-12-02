export default function LineChart() {
    return (
        <div className="chart-area">
        <div className="chart-y">
            <span>100</span>
            <span>90</span>
            <span>80</span>
            <span>70</span>
            <span>60</span>
        </div>

        <div className="chart-plot">
            {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} style={{ top: `${i * 25}%` }} />
            ))}

            <svg viewBox="0 0 600 180" preserveAspectRatio="none">
            <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8475d6" stopOpacity=".25" />
                <stop offset="1" stopColor="#8475d6" stopOpacity="0" />
                </linearGradient>
            </defs>

            <path
                d="M8 145 C75 130,90 125,155 118 S235 96,300 92 S385 72,445 62 S535 28,592 22 L592 180 L8 180Z"
                fill="url(#area)"
            />

            <path
                d="M8 145 C75 130,90 125,155 118 S235 96,300 92 S385 72,445 62 S535 28,592 22"
                fill="none"
                stroke="#8475D6"
                strokeWidth="4"
                strokeLinecap="round"
            />

            {[
                [8, 145, 81.5],
                [155, 118, 83.2],
                [300, 92, 85.4],
                [445, 62, 86.3],
                [592, 22, 87.4],
            ].map(([x, y, value], index) => (
                <circle
                key={x}
                cx={x}
                cy={y}
                r="6"
                fill="white"
                stroke="#8475D6"
                strokeWidth="3"
                >
                <title>{`Semester ${index + 1}: ${value}`}</title>
                </circle>
            ))}
            </svg>

            <div className="chart-x">
            {["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5"].map((semester) => (
                <span key={semester}>{semester}</span>
            ))}
            </div>
        </div>
        </div>
    );
}