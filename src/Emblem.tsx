import type { ReactNode } from "react";

/** Drawing that stands for an app: a white shape with black details on a black tile of 32 by 32 units. */
export interface Emblem {
    /** Name of the app. */
    name: string;
    shape: ReactNode;
    details?: ReactNode;
    /** Center of each eye. */
    eyes: readonly (readonly [x: number, y: number])[];
    /** Radius of an eye. */
    eye: number;
    /** The eyes lie in dark details, so they are light. */
    light?: boolean;
}

const lid = ([x, y]: readonly [number, number]) => `M${x - 1.75} ${y - 0.3}q1.75 1.9 3.5 0`;

// Eyes shut. In a Gate they open when someone comes.
export function Asleep({ emblem, size }: { emblem: Emblem; size: number }) {
    const look = emblem.light ? "#fff" : "#000";
    return (
        <svg className="asleep" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
            <rect width="32" height="32" rx="7" fill="#000" />
            <g fill="#fff">{emblem.shape}</g>
            <g fill="#000">{emblem.details}</g>
            <path className="shut" d={emblem.eyes.map(lid).join("")} fill="none" stroke={look} strokeLinecap="round" />
            <g className="awake" fill={look}>
                {emblem.eyes.map(([cx, cy]) => (
                    <circle key={cx} cx={cx} cy={cy} r={emblem.eye} />
                ))}
            </g>
        </svg>
    );
}

/** Says that there is nothing here, under the emblem with its eyes shut. */
export function Empty({ emblem, children }: { emblem: Emblem; children: string }) {
    return (
        <div className="empty">
            <svg width={72} height={72} viewBox="0 0 32 32" aria-hidden>
                <g fill="var(--edge)">{emblem.shape}</g>
                <g fill="var(--ground)">{emblem.details}</g>
                <path d={emblem.eyes.map(lid).join("")} fill="none" stroke={emblem.light ? "var(--edge)" : "var(--ground)"} strokeLinecap="round" />
            </svg>
            {children}
        </div>
    );
}
