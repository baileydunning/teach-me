import { bounds, network } from "@/content/network";
import type { RouteMapProps } from "./RouteMap";
import { Legend } from "./RouteMap";

/**
 * Local map shown when tiles cannot load. It draws the real trail geometry
 * from the bundled dataset (no invented contours), so route building still works.
 */
export default function RouteMapFallback({
  route,
  optionIds,
  previewId,
  campsites = [],
  springs = [],
  selectedCampsiteId,
  onSegment,
  onCampsite,
}: RouteMapProps) {
  const [[south, west], [north, east]] = bounds(network.segments);
  const latMid = (south + north) / 2;
  const kx = Math.cos((latMid * Math.PI) / 180);
  const W = 600;
  const pad = 36;
  const scale = (W - pad * 2) / ((east - west) * kx);
  const H = Math.round((north - south) * scale + pad * 2);
  const px = (lat: number, lon: number) =>
    [pad + (lon - west) * kx * scale, pad + (north - lat) * scale] as const;
  const path = (g: [number, number][]) =>
    g
      .map(
        ([la, lo], i) =>
          `${i ? "L" : "M"}${px(la, lo)
            .map((v) => v.toFixed(1))
            .join(" ")}`,
      )
      .join("");
  const routeIds = new Set(route?.steps.map((s) => s.segmentId) ?? []);

  return (
    <div>
      <p className="mb-2 rounded-sm bg-paper-deep px-3 py-2 text-sm">
        Map tiles could not load, so this simplified map shows the real trail
        lines without contours. The lists beside it still work.
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full rounded-sm border border-line bg-paper"
        role="img"
        aria-label="Simplified map of the trail network"
      >
        {network.segments.map((seg) => {
          const inRoute = routeIds.has(seg.id);
          const isOption = optionIds.includes(seg.id);
          const isPreview = seg.id === previewId;
          return (
            <path
              key={seg.id}
              d={path(seg.geometry)}
              fill="none"
              stroke={
                isPreview
                  ? "#c2410c"
                  : inRoute
                    ? "var(--color-forest)"
                    : isOption
                      ? "var(--color-rock)"
                      : "#6b6f63"
              }
              strokeOpacity={inRoute || isOption || isPreview ? 1 : 0.5}
              strokeWidth={isPreview ? 7 : inRoute ? 5 : isOption ? 4 : 2.5}
              strokeDasharray={
                isOption && !inRoute && !isPreview ? "8 6" : undefined
              }
              onClick={
                isOption && onSegment ? () => onSegment(seg.id) : undefined
              }
              className={isOption ? "cursor-pointer" : undefined}
            />
          );
        })}
        {network.nodes.map((n) => {
          const [x, y] = px(n.lat, n.lon);
          return n.kind === "trailhead" ? (
            <g key={n.id}>
              <circle
                cx={x}
                cy={y}
                r={7}
                fill={
                  route?.start === n.id
                    ? "var(--color-rock)"
                    : "var(--color-paper)"
                }
                stroke="var(--color-forest)"
                strokeWidth={2}
              />
              <text
                x={x > W / 2 ? x - 10 : x + 10}
                y={y - 10}
                textAnchor={x > W / 2 ? "end" : "start"}
                fontSize={12}
                fontWeight={600}
                fill="var(--color-forest)"
              >
                {n.name.replace(" (formerly Squaw Flat)", "")}
              </text>
            </g>
          ) : (
            <circle
              key={n.id}
              cx={x}
              cy={y}
              r={3.5}
              fill="var(--color-forest)"
            />
          );
        })}
        {springs.map((sp) => {
          const [x, y] = px(sp.lat, sp.lon);
          return (
            <g key={sp.id}>
              <circle
                cx={x}
                cy={y}
                r={6}
                fill="#3b7bbf"
                stroke="#fff"
                strokeWidth={2}
              />
              <text
                x={x - 10}
                y={y + 18}
                textAnchor="end"
                fontSize={12}
                fontStyle="italic"
                fill="var(--color-water)"
              >
                {sp.name}
              </text>
            </g>
          );
        })}
        {campsites.map((c) => {
          const [x, y] = px(c.lat, c.lon);
          const sel = c.id === selectedCampsiteId;
          return (
            <g
              key={c.id}
              onClick={onCampsite ? () => onCampsite(c.id) : undefined}
              className="cursor-pointer"
            >
              <rect
                x={x - 16}
                y={y - 10}
                width={32}
                height={20}
                rx={3}
                fill={sel ? "var(--color-rock)" : "var(--color-paper)"}
                stroke="var(--color-forest)"
                strokeWidth={1.5}
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={sel ? "#fff" : "var(--color-forest)"}
              >
                {c.name}
              </text>
            </g>
          );
        })}
        <text
          x={12}
          y={18}
          textAnchor="start"
          fontSize={12}
          fontWeight={700}
          fill="var(--color-ink-soft)"
        >
          N ↑
        </text>
      </svg>
      <Legend />
    </div>
  );
}
