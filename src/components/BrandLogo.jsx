import React, { useId } from 'react';

export default function BrandLogo({ size = 28, className = '' }) {
  const gradId = useId();

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d77838" />
          <stop offset="100%" stopColor="#762415" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="18" height="18" rx="3" fill={`url(#${gradId})`} />
      <path
        d="M12 14v12h14"
        fill="none"
        stroke="#c76931"
        strokeWidth="2.6"
        strokeLinecap="square"
      />
    </svg>
  );
}
