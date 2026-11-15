/**
 * Illustrative packaging (not product photos), in the Petrol & Saffron palette.
 * Used for category tiles and for catalogue products that have no image.
 */
export type PackKind = "box" | "blister" | "bottle" | "jar";

const P = "#0A5A75"; // petrol
const A = "#F4B63F"; // saffron
const T = "#D6EAF0"; // tint
const L = "#DBE8ED"; // line
const I = "#0D2530"; // ink

export function packKindFor(form?: string, name?: string): PackKind {
  const s = `${form ?? ""} ${name ?? ""}`.toLowerCase();
  if (/syrup|suspension|solution|liquid|drop|inject|infusion|vial|lotion|wash|spray/.test(s)) return "bottle";
  if (/capsule|blister|strip/.test(s)) return "blister";
  if (/softgel|vegicap|powder|granule|sachet|jar|cream|gel|ointment/.test(s)) return "jar";
  return "box";
}

export function PackArt({ kind, className }: { kind: PackKind; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <ellipse cx="100" cy="170" rx="58" ry="7" fill={I} opacity="0.07" />
      {kind === "box" && (
        <g>
          <rect x="62" y="40" width="76" height="124" rx="8" fill="#FFFFFF" />
          <rect x="138" y="48" width="16" height="112" rx="4" fill={P} opacity="0.8" />
          <rect x="62" y="90" width="76" height="28" fill={P} />
          <circle cx="79" cy="104" r="8" fill={A} />
          <rect x="92" y="100" width="36" height="6" rx="3" fill="#FFFFFF" />
          <rect x="72" y="56" width="48" height="7" rx="3.5" fill={I} opacity="0.6" />
          <rect x="72" y="134" width="52" height="5" rx="2.5" fill={I} opacity="0.12" />
        </g>
      )}
      {kind === "blister" && (
        <g transform="translate(36 64) rotate(-10 64 36)">
          <rect width="128" height="76" rx="16" fill="#FFFFFF" stroke={L} strokeWidth="2" />
          <ellipse cx="28" cy="38" rx="11" ry="18" fill={T} />
          <ellipse cx="57" cy="38" rx="11" ry="18" fill={T} />
          <ellipse cx="86" cy="38" rx="11" ry="18" fill={T} />
          <ellipse cx="108" cy="38" rx="7" ry="18" fill={A} opacity="0.85" />
        </g>
      )}
      {kind === "bottle" && (
        <g>
          <rect x="78" y="30" width="44" height="24" rx="8" fill={P} />
          <rect x="64" y="50" width="72" height="114" rx="22" fill="#FFFFFF" stroke={L} strokeWidth="2" />
          <rect x="74" y="86" width="52" height="46" rx="10" fill={T} />
          <rect x="84" y="100" width="32" height="6" rx="3" fill={P} />
          <rect x="84" y="112" width="20" height="6" rx="3" fill={A} />
        </g>
      )}
      {kind === "jar" && (
        <g>
          <rect x="60" y="44" width="80" height="24" rx="8" fill={A} />
          <rect x="52" y="64" width="96" height="100" rx="20" fill="#FFFFFF" stroke={L} strokeWidth="2" />
          <rect x="64" y="92" width="72" height="44" rx="10" fill={P} />
          <circle cx="81" cy="114" r="8" fill={A} />
          <rect x="94" y="110" width="32" height="6" rx="3" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}
