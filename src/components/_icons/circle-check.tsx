import type { SVGProps } from 'react';
const SvgCircleCheck = (props: SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        className="circle-check_svg__lucide circle-check_svg__lucide-circle-check-icon circle-check_svg__lucide-circle-check"
        viewBox="0 0 24 24"
        {...props}
    >
        <circle cx={12} cy={12} r={10} />
        <path d="m9 12 2 2 4-4" />
    </svg>
);
export default SvgCircleCheck;
