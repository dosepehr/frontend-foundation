import type { SVGProps } from 'react';
const SvgEye = (props: SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        className="eye_svg__lucide eye_svg__lucide-eye-icon eye_svg__lucide-eye"
        viewBox="0 0 24 24"
        {...props}
    >
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle cx={12} cy={12} r={3} />
    </svg>
);
export default SvgEye;
