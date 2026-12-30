// Outline handset for a 24px stroked icon frame.
export function PhoneGlyph() {
  return (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  );
}

// A phone number with the Indian flag in front. Drawn, not an emoji: Windows
// shows flag emoji as the letters "IN". Sized in em, so it follows the text.
export default function PhoneNumber({ phone }: { phone: string }) {
  return (
    <span className="inline-flex items-center gap-[0.45em] whitespace-nowrap">
      <svg
        aria-hidden="true"
        viewBox="0 0 36 24"
        className="h-[0.9em] w-[1.35em] shrink-0 rounded-[2px]"
      >
        <path fill="#ff9933" d="M0 0h36v8H0z" />
        <path fill="#ffffff" d="M0 8h36v8H0z" />
        <path fill="#138808" d="M0 16h36v8H0z" />
        <g fill="none" stroke="#000080">
          <circle cx="18" cy="12" r="3.1" strokeWidth=".7" />
          {/* 24 spokes */}
          <circle
            cx="18"
            cy="12"
            r="1.5"
            strokeWidth="3"
            pathLength="48"
            strokeDasharray=".5 1.5"
          />
        </g>
        {/* Keeps the white band visible on a white page. */}
        <path
          fill="none"
          stroke="#031c35"
          strokeOpacity=".25"
          d="M.5.5h35v23H.5z"
        />
      </svg>
      {phone}
    </span>
  );
}
