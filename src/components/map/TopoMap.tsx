"use client";

import MilesScale from "./MilesScale";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import { type NeedlesSite } from "@/content/needles";
import MapFallback from "./MapFallback";
import { useTileSources } from "./tiles";
import ContourOverlay from "./ContourOverlay";
import { useSettings } from "../settings/settings";
import {
  bounds as networkBounds,
  network,
  springs,
  trailheads,
} from "@/content/network";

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
 * Real topographic map (USGS Topo, then OpenTopoMap) of the Needles. It opens
 * on the four markers and can be dragged anywhere across the district's trail
 * network. Scroll-wheel zoom is off so the page scrolls normally.
 * If tiles fail, a local schematic takes over so the exercise still works.
 */
export default function TopoMap({ sites, selectedId, onSelect }: Props) {
  const tiles = useTileSources();
  const { contrast } = useSettings();

  // Dragging is limited to the whole Needles trail network, not just the markers.
  const [[south, west], [north, east]] = networkBounds(network.segments);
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
        bounds={L.latLngBounds(sites.map((s) => [s.lat, s.lng])).pad(0.25)}
        minZoom={11}
        maxZoom={17}
        maxBounds={bounds.pad(0.15)}
        maxBoundsViscosity={1}
        scrollWheelZoom={false}
        className="aspect-[4/3] w-full rounded-sm border border-line sm:aspect-[16/10]"
        aria-label="Topographic map of the Needles District from Chesler Park to the Colorado River, with four lettered markers"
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
        <MilesScale />
        <ContourOverlay />
        {/* Trails, trailheads, campsites and a spring, for context around the four places. */}
        {network.rivers.map((r) => (
          <Polyline
            key={r.name + r.geometry[0].join()}
            positions={r.geometry}
            interactive={false}
            pathOptions={{ color: "#2f74b5", weight: 4, opacity: 0.75 }}
          />
        ))}
        {network.nodes
          .filter((nd) => nd.id === "colorado-river")
          .map((nd) => (
            <Marker
              key={nd.id}
              position={[nd.lat, nd.lon]}
              interactive={false}
              keyboard={false}
              icon={L.divIcon({
                className: "",
                html: '<span class="place-label place-label-water">Colorado River</span>',
                iconSize: [0, 0],
                iconAnchor: [-8, 10],
              })}
            />
          ))}
        {network.segments.map((seg) => (
          <Polyline
            key={seg.id}
            positions={seg.geometry}
            interactive={false}
            pathOptions={{
              color: "#22402f",
              weight: contrast ? 4 : 2.5,
              opacity: contrast ? 1 : 0.7,
              dashArray: "6 5",
            }}
          />
        ))}
        {trailheads.map((th) => (
          <CircleMarker
            key={th.id}
            center={[th.lat, th.lon]}
            radius={7}
            pathOptions={{
              color: "#22402f",
              weight: 2.5,
              fillColor: "#f4eee2",
              fillOpacity: 1,
            }}
          >
            <Tooltip>{th.name}</Tooltip>
          </CircleMarker>
        ))}
        {network.campsites.map((c) => (
          <Marker
            key={c.id}
            position={[c.lat, c.lon]}
            interactive={false}
            keyboard={false}
            icon={L.divIcon({
              className: "",
              html: `<span class="camp-pin">${c.name}</span>`,
              iconSize: [34, 18],
              iconAnchor: [17, 9],
            })}
          />
        ))}
        {springs.map((sp) => (
          <CircleMarker
            key={sp.id}
            center={[sp.lat, sp.lon]}
            radius={6}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#3b7bbf",
              fillOpacity: 1,
            }}
          >
            <Tooltip>{sp.name}</Tooltip>
          </CircleMarker>
        ))}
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
