"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useMemo } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  ScaleControl,
  TileLayer,
} from "react-leaflet";
import { needlesView, type NeedlesSite } from "@/content/needles";
import MapFallback from "./MapFallback";
import { useTileSources } from "./tiles";

type Props = {
  sites: NeedlesSite[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function pinIcon(letter: string, selected: boolean) {
  return L.divIcon({
    className: "",
    html: `<span class="site-pin" data-selected="${selected}">${letter}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

/**
 * Real topographic map (USGS Topo, then OpenTopoMap) of the Chesler Park area. Navigation is limited to the area
 * around the markers, scroll-wheel zoom is off so the page scrolls normally,
 * and one-finger dragging is off on touch screens for the same reason.
 * If tiles fail, a local schematic takes over so the exercise still works.
 */
export default function TopoMap({ sites, selectedId, onSelect }: Props) {
  const tiles = useTileSources();
  const coarsePointer = useMemo(
    () => window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  const { south, west, north, east } = needlesView.bounds;
  const bounds = L.latLngBounds([south, west], [north, east]);
  const selected = sites.find((s) => s.id === selectedId);

  if (tiles.failed) {
    return (
      <MapFallback sites={sites} selectedId={selectedId} onSelect={onSelect} />
    );
  }

  return (
    <div className="relative">
      <MapContainer
        center={[needlesView.center.lat, needlesView.center.lng]}
        zoom={needlesView.zoom}
        minZoom={12}
        maxZoom={17}
        maxBounds={bounds.pad(0.15)}
        maxBoundsViscosity={1}
        scrollWheelZoom={false}
        dragging={!coarsePointer}
        className="aspect-[4/3] w-full rounded-sm border border-line sm:aspect-[16/10]"
        aria-label="Topographic map of the Chesler Park area in the Needles District, with three lettered markers"
      >
        <TileLayer
          key={tiles.source.id}
          url={tiles.source.url}
          subdomains={tiles.source.subdomains ?? []}
          maxNativeZoom={tiles.source.maxNativeZoom}
          maxZoom={17}
          attribution={tiles.source.attribution}
          eventHandlers={tiles.handlers}
        />
        <ScaleControl
          position="bottomleft"
          imperial
          metric={false}
          maxWidth={160}
        />
        {selected && (
          <Circle
            center={[selected.lat, selected.lng]}
            radius={350}
            pathOptions={{
              color: "#a4482a",
              weight: 3,
              dashArray: "6 6",
              fillOpacity: 0.08,
            }}
          />
        )}
        {sites.map((site) => (
          <Marker
            key={site.id}
            position={[site.lat, site.lng]}
            icon={pinIcon(site.letter, site.id === selectedId)}
            title={`Marker ${site.letter}`}
            eventHandlers={{ click: () => onSelect(site.id) }}
          />
        ))}
      </MapContainer>
      {tiles.loading && (
        <p className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-sm bg-paper/90 px-3 py-1 text-sm">
          Loading map tiles…
        </p>
      )}
    </div>
  );
}
