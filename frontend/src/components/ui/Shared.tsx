import type { ReactNode } from "react";

// ICON
const iconPaths: Record<string, ReactNode> = {
    grid: (
        <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
        </>
    ),

    user: (
        <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </>
    ),

    book: (
        <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22z" />
        <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22z" />
        </>
    ),

    spark: (
        <>
        <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7z" />
        <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
        </>
    ),

    building: (
        <>
        <path d="M3 21h18M5 21V9l7-5 7 5v12" />
        <path d="M9 21v-6h6v6M9 10h.01M15 10h.01" />
        </>
    ),

    target: (
        <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
        </>
    ),

    chart: (
        <>
        <path d="M4 19V9M10 19V5M16 19v-7M22 19V2" />
        <path d="M2 22h20" />
        </>
    ),

    logout: (
        <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        </>
    ),

    search: (
        <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
        </>
    ),

    bell: (
        <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
        </>
    ),

    chevron: <path d="m9 18 6-6-6-6" />,

    check: <path d="m5 12 4 4L19 6" />,

    edit: (
        <>
        <path d="m14 5 5 5L8 21H3v-5z" />
        <path d="m13 6 5 5" />
        </>
    ),

    filter: (
        <>
        <path d="M4 5h16M7 12h10M10 19h4" />
        </>
    ),

    info: (
        <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7h.01" />
        </>
    ),

    arrow: (
        <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
        </>
    ),

    menu: (
        <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        </>
    ),

    close: (
        <>
        <path d="m6 6 12 12M18 6 6 18" />
        </>
    ),

    cap: (
        <>
        <path d="m2 10 10-5 10 5-10 5z" />
        <path d="M6 12.5V17c3 2.5 9 2.5 12 0v-4.5M22 10v6" />
        </>
    ),

    school: (
        <>
        <path d="M3 21h18M5 21V9l7-5 7 5v12" />
        <path d="M9 21v-5h6v5M8 11h.01M12 11h.01M16 11h.01" />
        </>
    ),

    shield: (
        <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-5" />
        </>
    ),

    eye: (
        <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12" />
        <circle cx="12" cy="12" r="2.5" />
        </>
    ),
};

export function Icon({
    name,
    size = 20,
}: {
    name: string;
    size?: number;
}) {
    return (
        <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        >
        {iconPaths[name]}
        </svg>
    );
}

// LOGO TRACKPATH
export function Logo({
    inverse = false,
}: {
    inverse?: boolean;
}) {
    return (
        <div className={`logo ${inverse ? "logo-inverse" : ""}`}>
        <span className="logo-mark">
            <span />
        </span>
        <span>TrackPath</span>
        </div>
    );
}