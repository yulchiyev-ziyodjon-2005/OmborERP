interface BrandLogoProps {
  size?: number
  className?: string
}

export function BrandLogo({ size = 32, className = '' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="3.5" height="24" rx="1.75" fill="#0F172A" />
      <rect x="24.5" y="4" width="3.5" height="24" rx="1.75" fill="#0F172A" />
      <rect x="10" y="5.5" width="12" height="5" rx="1.5" fill="#1D4ED8" />
      <rect x="10" y="13.5" width="5.25" height="5" rx="1.5" fill="#3B82F6" />
      <rect x="16.75" y="13.5" width="5.25" height="5" rx="1.5" fill="#3B82F6" />
      <rect x="10" y="21.5" width="12" height="5" rx="1.5" fill="#0F172A" />
    </svg>
  )
}
