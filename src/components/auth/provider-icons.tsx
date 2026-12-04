import type { SVGProps } from "react";

export function GoogleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

export function MicrosoftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path fill="#F25022" d="M1 1h10v10H1z" />
      <path fill="#7FBA00" d="M13 1h10v10H13z" />
      <path fill="#00A4EF" d="M1 13h10v10H1z" />
      <path fill="#FFB900" d="M13 13h10v10H13z" />
    </svg>
  );
}

export function AppleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M16.365 12.79c.02 2.54 2.23 3.39 2.255 3.4-.02.06-.353 1.21-1.161 2.4-.7 1.03-1.427 2.05-2.57 2.07-1.124.02-1.486-.67-2.77-.67-1.282 0-1.683.65-2.75.69-1.103.04-1.945-1.12-2.65-2.14-1.445-2.09-2.55-5.91-1.066-8.49.737-1.28 2.055-2.09 3.485-2.11 1.083-.02 2.104.73 2.766.73.66 0 1.902-.9 3.206-.77.547.02 2.08.22 3.066 1.66-.08.05-1.83 1.07-1.81 3.23ZM14.26 4.84c.59-.72.99-1.72.88-2.72-.85.03-1.88.57-2.49 1.29-.55.64-1.02 1.66-.9 2.64.95.07 1.92-.48 2.51-1.21Z" />
    </svg>
  );
}
