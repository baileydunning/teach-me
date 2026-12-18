import { needlesView, type NeedlesSite } from "@/content/needles";

type Props = {
  sites: NeedlesSite[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/**
 * Shown when map tiles cannot load. It keeps the markers in their real
 * relative positions but does not draw contours, because inventing them would
 * misrepresent the real terrain. The exercise continues through the text
 * descriptions beside it.
 */
export default function MapFallback({ sites, selectedId, onSelect }: Props) {
  const { south, west, north, east } = needlesView.bounds;
  const left = (lng: number) => ((lng - west) / (east - west)) * 100;
  const top = (lat: number) => ((north - lat) / (north - south)) * 100;

  return (
    <div className="rounded-sm border border-line bg-paper-deep p-4">
      <p className="font-semibold">The map tiles could not load.</p>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        This sketch shows where the three markers sit relative to each other.
        Open &quot;Describe the map at each marker&quot; below to read what the
        contour lines show at each one.
      </p>
      <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-sm border border-line bg-paper">
        <span
          className="absolute top-2 right-3 text-xs font-semibold text-ink-soft"
          aria-hidden="true"
        >
          N ↑
        </span>
        {sites.map((site) => (
          <button
            key={site.id}
            type="button"
            onClick={() => onSelect(site.id)}
            aria-pressed={site.id === selectedId}
            aria-label={`Marker ${site.letter}`}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${left(site.lng)}%`, top: `${top(site.lat)}%` }}
          >
            <span className="site-pin" data-selected={site.id === selectedId}>
              {site.letter}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
