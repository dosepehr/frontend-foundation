import type { SVGProps } from 'react';
const SvgTriangleAlert = (props: SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        className="triangle-alert_svg__lucide triangle-alert_svg__lucide-triangle-alert-icon triangle-alert_svg__lucide-triangle-alert"
        viewBox="0 0 24 24"
        {...props}
    >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" />
    </svg>
);
export default SvgTriangleAlert;
