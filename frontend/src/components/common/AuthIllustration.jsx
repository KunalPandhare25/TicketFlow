
import { useId } from "react";

const AuthIllustration = () => {
    const id = useId();

    const glowId = `${id}-glow`;
    const chartId = `${id}-chart`;
    const panelId = `${id}-panel`;

    const statistics = [
        { label: "Open", value: "24" },
        { label: "Active", value: "12" },
        { label: "Solved", value: "86" },
    ];

    return (
        <div
            aria-hidden="true"
            className="tf-auth-illustration relative mx-auto w-full shrink-0 select-none"
        >
            <svg
                viewBox="0 0 520 360"
                className="block h-auto w-full overflow-visible"
                xmlns="http://www.w3.org/2000/svg"
                fontFamily="Inter, sans-serif"
            >
                <defs>
                    <radialGradient id={glowId}>
                        <stop
                            offset="0%"
                            stopColor="#7545ee"
                            stopOpacity="0.45"
                        />
                        <stop
                            offset="100%"
                            stopColor="#7545ee"
                            stopOpacity="0"
                        />
                    </radialGradient>

                    <linearGradient
                        id={panelId}
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#302548" />
                        <stop offset="100%" stopColor="#211932" />
                    </linearGradient>

                    <linearGradient
                        id={chartId}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#a78bfa"
                            stopOpacity="0.35"
                        />
                        <stop
                            offset="100%"
                            stopColor="#a78bfa"
                            stopOpacity="0"
                        />
                    </linearGradient>
                </defs>

                {/* Background glow */}
                <ellipse
                    cx="260"
                    cy="180"
                    rx="250"
                    ry="175"
                    fill={`url(#${glowId})`}
                />

                {/* Orbit rings */}
                {[110, 145, 175].map((radius) => (
                    <circle
                        key={radius}
                        cx="260"
                        cy="180"
                        r={radius}
                        fill="none"
                        stroke="#a78bfa"
                        strokeOpacity="0.1"
                    />
                ))}

                {/* Decorative particles */}
                <g className="tf-twinkle" style={{ transformOrigin: "45px 110px" }}>
                    <path
                        d="M45 102 V118 M37 110 H53"
                        stroke="#c4b5fd"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </g>

                <circle
                    cx="474"
                    cy="176"
                    r="4"
                    fill="#c4b5fd"
                />

                <circle
                    cx="85"
                    cy="48"
                    r="2.5"
                    fill="#a78bfa"
                    opacity="0.6"
                />

                {/* Main dashboard */}
                <g className="tf-dashboard-float">
                    <g transform="rotate(-6 260 180)">
                        <rect
                            x="75"
                            y="55"
                            width="365"
                            height="250"
                            rx="17"
                            fill="#000000"
                            opacity="0.18"
                            transform="translate(0 12)"
                        />

                        <rect
                            x="75"
                            y="55"
                            width="365"
                            height="250"
                            rx="17"
                            fill={`url(#${panelId})`}
                            stroke="#63547f"
                            strokeOpacity="0.7"
                        />

                        {/* Window toolbar */}
                        <path
                            d="M92 55 H423 Q440 55 440 72 V86 H75 V72 Q75 55 92 55Z"
                            fill="#392f50"
                        />

                        {["#fb7185", "#fbbf24", "#34d399"].map(
                            (color, index) => (
                                <circle
                                    key={color}
                                    cx={92 + index * 13}
                                    cy="71"
                                    r="4"
                                    fill={color}
                                />
                            )
                        )}

                        <text
                            x="422"
                            y="74"
                            textAnchor="end"
                            fontSize="9"
                            fill="#c4b5fd"
                        >
                            TicketFlow Workspace
                        </text>

                        {/* Sidebar */}
                        <rect
                            x="85"
                            y="96"
                            width="43"
                            height="198"
                            rx="8"
                            fill="#19132d"
                        />

                        {/* Sidebar logo */}
                        <g
                            transform="translate(96 109)"
                            fill="none"
                            stroke="#c4b5fd"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        >
                            <path d="M10 0 L20 6 L10 12 L0 6Z" />
                            <path d="M0 11 L10 17 L20 11" />
                            <path d="M0 16 L10 22 L20 16" />
                        </g>

                        {/* Sidebar navigation */}
                        <rect
                            x="92"
                            y="143"
                            width="29"
                            height="27"
                            rx="7"
                            fill="#7545ee"
                            fillOpacity="0.3"
                        />

                        <g fill="none" stroke="#b5a5e3" strokeWidth="1.3">
                            <rect x="99" y="150" width="6" height="6" rx="1.5" />
                            <rect x="108" y="150" width="6" height="6" rx="1.5" />
                            <rect x="99" y="159" width="6" height="6" rx="1.5" />
                            <rect x="108" y="159" width="6" height="6" rx="1.5" />

                            <rect x="98" y="183" width="17" height="10" rx="3" />

                            <path d="M101 219 V210 M107 219 V204 M113 219 V213" />

                            <path d="M100 241 Q107 231 114 241 V247 H100Z" />
                            <path d="M104 250 H110" />

                            <circle cx="107" cy="274" r="7" />
                            <circle cx="107" cy="274" r="2" />
                        </g>

                        {/* Dashboard title */}
                        <text
                            x="143"
                            y="110"
                            fontSize="9"
                            fontWeight="500"
                            fill="#b5a5e3"
                        >
                            WORKSPACE
                        </text>

                        <text
                            x="143"
                            y="131"
                            fontSize="16"
                            fontWeight="700"
                            fill="#ffffff"
                        >
                            Support overview
                        </text>

                        {/* Ticket statistics */}
                        {statistics.map((item, index) => {
                            const x = 143 + index * 96;

                            return (
                                <g key={item.label}>
                                    <rect
                                        x={x}
                                        y="145"
                                        width="87"
                                        height="61"
                                        rx="9"
                                        fill="#ffffff"
                                        fillOpacity="0.055"
                                        stroke="#ffffff"
                                        strokeOpacity="0.09"
                                    />

                                    <text
                                        x={x + 11}
                                        y="164"
                                        fontSize="10"
                                        fill="#aaa0c5"
                                    >
                                        {item.label}
                                    </text>

                                    <text
                                        x={x + 11}
                                        y="190"
                                        fontSize="24"
                                        fontWeight="700"
                                        fill="#ffffff"
                                    >
                                        {item.value}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Activity chart */}
                        <rect
                            x="143"
                            y="217"
                            width="279"
                            height="77"
                            rx="9"
                            fill="#19132d"
                        />

                        <text
                            x="154"
                            y="234"
                            fontSize="10"
                            fill="#c7bfdc"
                        >
                            Ticket activity
                        </text>

                        {[249, 265, 281].map((y) => (
                            <line
                                key={y}
                                x1="155"
                                x2="410"
                                y1={y}
                                y2={y}
                                stroke="#ffffff"
                                strokeOpacity="0.07"
                            />
                        ))}

                        <path
                            d="M155 281 C180 278 185 259 210 265
                               S244 278 265 251
                               S294 265 316 244
                               S350 257 375 237
                               S397 243 410 233
                               V288 H155Z"
                            fill={`url(#${chartId})`}
                        />

                        <path
                            d="M155 281 C180 278 185 259 210 265
                               S244 278 265 251
                               S294 265 316 244
                               S350 257 375 237
                               S397 243 410 233"
                            fill="none"
                            stroke="#a78bfa"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />

                        <circle
                            cx="410"
                            cy="233"
                            r="4"
                            fill="#c4b5fd"
                        />
                    </g>
                </g>

                {/* Classification card */}
                <g className="tf-card-float">
                    <g transform="rotate(6 405 67)">
                        <rect
                            x="300"
                            y="23"
                            width="205"
                            height="92"
                            rx="14"
                            fill="#f7f5ff"
                        />

                        <rect
                            x="313"
                            y="36"
                            width="32"
                            height="32"
                            rx="9"
                            fill="#e9e2ff"
                        />

                        <path
                            d="M329 42 L332 49 L339 52
                               L332 55 L329 62
                               L326 55 L319 52
                               L326 49Z"
                            fill="none"
                            stroke="#7545ee"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />

                        <text
                            x="355"
                            y="49"
                            fontSize="12"
                            fontWeight="700"
                            fill="#242039"
                        >
                            Ticket classified
                        </text>

                        <text
                            x="355"
                            y="63"
                            fontSize="9"
                            fill="#64748b"
                        >
                            Intelligent automation
                        </text>

                        <rect
                            x="313"
                            y="80"
                            width="68"
                            height="22"
                            rx="6"
                            fill="#ede9fe"
                        />

                        <text
                            x="347"
                            y="94"
                            fontSize="9"
                            fontWeight="600"
                            textAnchor="middle"
                            fill="#7545ee"
                        >
                            Technical
                        </text>

                        <rect
                            x="388"
                            y="80"
                            width="92"
                            height="22"
                            rx="6"
                            fill="#fef3c7"
                        />

                        <text
                            x="434"
                            y="94"
                            fontSize="9"
                            fontWeight="600"
                            textAnchor="middle"
                            fill="#b45309"
                        >
                            High priority
                        </text>
                    </g>
                </g>

                {/* Resolution card */}
                <g className="tf-card-float-delayed">
                    <g transform="rotate(3 130 290)">
                        <rect
                            x="13"
                            y="252"
                            width="238"
                            height="83"
                            rx="14"
                            fill="#302644"
                            stroke="#63547f"
                        />

                        <rect
                            x="27"
                            y="266"
                            width="37"
                            height="37"
                            rx="10"
                            fill="#34d399"
                            fillOpacity="0.12"
                        />

                        <circle
                            cx="45.5"
                            cy="284.5"
                            r="11"
                            stroke="#6ee7b7"
                            strokeWidth="1.7"
                            fill="none"
                        />

                        <path
                            d="M40 284 L44 288 L51 280"
                            stroke="#6ee7b7"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                        />

                        <text
                            x="76"
                            y="280"
                            fontSize="13"
                            fontWeight="600"
                            fill="#ffffff"
                        >
                            Ticket resolved
                        </text>

                        <text
                            x="76"
                            y="296"
                            fontSize="10"
                            fill="#c4b5fd"
                        >
                            Workflow completed
                        </text>

                        <rect
                            x="27"
                            y="316"
                            width="210"
                            height="4"
                            rx="2"
                            fill="#34d399"
                        />
                    </g>
                </g>

                {/* SLA indicator */}
                <g className="tf-card-float">
                    <g transform="rotate(-3 443 260)">
                        <rect
                            x="386"
                            y="244"
                            width="122"
                            height="36"
                            rx="10"
                            fill="#302644"
                            stroke="#63547f"
                        />

                        <circle
                            cx="402"
                            cy="262"
                            r="7"
                            fill="none"
                            stroke="#c4b5fd"
                            strokeWidth="1.5"
                        />

                        <path
                            d="M402 257 V262 L405 264"
                            fill="none"
                            stroke="#c4b5fd"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                        />

                        <text
                            x="415"
                            y="266"
                            fontSize="11"
                            fontWeight="500"
                            fill="#ffffff"
                        >
                            Within SLA
                        </text>
                    </g>
                </g>
            </svg>
        </div>
    );
};

export default AuthIllustration;
