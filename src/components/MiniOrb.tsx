"use client";

/* ═══════════════════════════════════════════════════════════════
   MINI ORB — Google-colored rotating gradient for nav/avatars
   ═══════════════════════════════════════════════════════════════ */

interface MiniOrbProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function MiniOrb({ size = 28, className = "", style = {} }: MiniOrbProps) {
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `conic-gradient(
          from 0deg,
          #4285f4,
          #a855f7,
          #ea4335,
          #fbbc04,
          #34a853,
          #4285f4
        )`,
        animation: "orbRotate 5s linear infinite",
        flexShrink: 0,
        position: "relative",
        boxShadow: `0 0 ${size * 0.4}px rgba(66, 133, 244, 0.25)`,
        ...style,
      }}
    >
      {/* Glass highlight */}
      <div
        style={{
          position: "absolute",
          inset: 2,
          borderRadius: "50%",
          background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.22), transparent 60%)",
        }}
      />
    </div>
  );
}
