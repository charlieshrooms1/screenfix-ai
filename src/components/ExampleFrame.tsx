import type { ExampleCase } from "@/lib/examples";

export function ExampleFrame({ frame }: { frame: ExampleCase["frames"][number] }) {
  return (
    <figure className="card overflow-hidden">
      <div className="relative aspect-[16/10] bg-[#1c2421]">
        <svg viewBox="0 0 1600 1000" className="h-full w-full">
          <rect width="1600" height="1000" fill="#1c2421" />
          <rect x="60" y="50" width="1480" height="70" rx="8" fill="#2a3330" />
          <circle cx="100" cy="85" r="8" fill="#c4622d" />
          <circle cx="128" cy="85" r="8" fill="#a67c2a" />
          <circle cx="156" cy="85" r="8" fill="#2f6b45" />
          <rect x="200" y="70" width="720" height="30" rx="6" fill="#3e4742" />
          <text x="220" y="91" fill="#e7e0d1" fontSize="16" fontFamily="ui-monospace, monospace">
            {frame.label}
          </text>
          <rect x="80" y="160" width="1440" height="760" rx="10" fill="#f3efe6" />
          <rect x="120" y="200" width="420" height="18" rx="4" fill="#cfc6b6" />
          <rect x="120" y="240" width="980" height="14" rx="4" fill="#e7e0d1" />
          <rect x="120" y="270" width="860" height="14" rx="4" fill="#e7e0d1" />
          <rect x="120" y="340" width="600" height="220" rx="8" fill="#fff" stroke="#cfc6b6" />
          {frame.boxes.map((b) => (
            <g key={b.n}>
              <rect
                x={b.x * 1600}
                y={b.y * 1000}
                width={b.w * 1600}
                height={b.h * 1000}
                fill="none"
                stroke="#c4622d"
                strokeWidth="4"
              />
              <rect x={b.x * 1600} y={b.y * 1000 - 28} width="32" height="28" fill="#c4622d" />
              <text
                x={b.x * 1600 + 16}
                y={b.y * 1000 - 8}
                textAnchor="middle"
                fill="#f3efe6"
                fontSize="16"
                fontFamily="ui-monospace, monospace"
              >
                {b.n}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="px-4 py-3 text-sm text-muted">{frame.caption}</figcaption>
    </figure>
  );
}
