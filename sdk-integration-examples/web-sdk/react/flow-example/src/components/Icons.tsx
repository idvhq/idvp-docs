import type { SVGProps } from "react";

// Simple line icons. They take the colour of the surrounding text.
function Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function IdCardIcon() {
  return (
    <Icon>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <circle cx="8.5" cy="10.5" r="2" />
      <path d="M5.5 15.5c.6-1.3 1.7-2 3-2s2.4.7 3 2" />
      <path d="M14 10h4.5M14 13.5h3" />
    </Icon>
  );
}

export function SelfieIcon() {
  return (
    <Icon>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <circle cx="12" cy="10" r="2.75" />
      <path d="M7.75 16.5c.9-1.7 2.4-2.75 4.25-2.75s3.35 1.05 4.25 2.75" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon width="36" height="36" strokeWidth="2.25">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function AlertIcon() {
  return (
    <Icon width="36" height="36" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.25M12 16.25h.01" />
    </Icon>
  );
}
