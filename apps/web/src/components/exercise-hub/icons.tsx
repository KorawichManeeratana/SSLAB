import type { ReactNode, SVGProps } from 'react'

type IconProps = { size?: number }

function Svg({ size, children, ...rest }: { size: number; children: ReactNode } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const CheckIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
)

export const InProgressIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><path d="M12 7v5l3 2" /><circle cx="12" cy="12" r="8" /></Svg>
)

export const NotSubmittedIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><circle cx="12" cy="12" r="8" /><path d="M8.5 12h7" /></Svg>
)

export const NotAcceptedIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><circle cx="12" cy="12" r="8" /><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" /></Svg>
)

export const NotStartedIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><circle cx="12" cy="12" r="8" strokeDasharray="3 3" /></Svg>
)

export const LockIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}><rect x="6" y="11" width="12" height="9" rx="2" /><path d="M9 11V8a3 3 0 0 1 6 0v3" /></Svg>
)

export const DeadlineIcon = ({ size = 13 }: IconProps) => (
  <Svg size={size}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></Svg>
)

export const SearchIcon = ({ size = 16 }: IconProps) => (
  <Svg size={size}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>
)

export const ChevronDownIcon = ({ size = 14 }: IconProps) => (
  <Svg size={size}><path d="M6 9l6 6 6-6" /></Svg>
)

export const ArrowRightIcon = ({ size = 14 }: IconProps) => (
  <Svg size={size}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
)
