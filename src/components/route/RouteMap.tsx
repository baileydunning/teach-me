"use client";

import MilesScale from "../map/MilesScale";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { bounds, network } from "@/content/network";
import { segmentById, type Route } from "@/lib/routes";
import RouteMapFallback from "./RouteMapFallback";
import { useTileSources } from "../map/tiles";
import ContourOverlay from "../map/ContourOverlay";
import { useSettings } from "../settings/settings";

export type RouteMapProps = {
  route: Route | null;
  optionIds: string[];
  /** A segment being previewed before it is added. */
  previewId?: string | null;
  campsites?: { id: string; name: string; lat: number; lon: number }[];
  springs?: { id: string; name: string; lat: number; lon: number }[];
  selectedCampsiteId?: string | null;
  onSegment?: (id: string) => void;
  onTrailhead?: (id: string) => void;
  onCampsite?: (id: string) => void;
  /** A node to draw attention to with a pulsing ring, such as a trailhead hovered in a list. */
  pulseNodeId?: string | null;
  /** Called when the real topographic tiles start loading, so lessons can use them. */
  onTilesLoaded?: () => void;
};

const COLORS = {
  base: "#6b6f63",
  option: "#a4482a",
  route: "#22402f",
  preview: "#c2410c",
};

/** Zooms to the part of the network in play (route so far and its next options) when it changes. */
function FitToFocus({ focus }: { focus: L.LatLngBounds | null }) {
  const map = useMap();
  const key = focus?.toBBoxString() ?? "";
  useEffect(() => {
    // Not animated: if the learner moves on mid-animation, Leaflet's zoom
    // animation fires after the map is removed and throws (_leaflet_pos).
    if (focus) map.fitBounds(focus.pad(0.15), { maxZoom: 15, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

/** Reports the map's zoom level, so labels can appear only once there is room for them. */
function ZoomWatcher({ onZoom }: { onZoom: (z: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  return null;
}

/** Places worth naming on the map that the trail network ends at. */
const PLACE_LABELS = [
  { nodeId: "colorado-river", text: "Colorado River", water: true },
  { nodeId: "confluence-overlook", text: "Confluence Overlook", water: false },
];

function placeIcon(text: string, water: boolean) {
  return L.divIcon({
    className: "",
    html: `<span class="place-label${water ? " place-label-water" : ""}">${text}</span>`,
    iconSize: [0, 0],
    iconAnchor: [-8, 10],
  });
}

const pulseIcon = L.divIcon({
  className: "",
  html: '<span class="pulse-ring" aria-hidden="true"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

/** A pulsing ring on a node. Pans the map if the node is out of view. */
function Pulse({ nodeId }: { nodeId: string }) {
  const map = useMap();
  const node = network.nodes.find((n) => n.id === nodeId);
  useEffect(() => {
    if (node && !map.getBounds().pad(-0.05).contains([node.lat, node.lon]))
      map.panTo([node.lat, node.lon], { animate: false });
  }, [map, node]);
  if (!node) return null;
  return (
    <Marker
      position={[node.lat, node.lon]}
      icon={pulseIcon}
      interactive={false}
      keyboard={false}
      zIndexOffset={1000}
    />
  );
}

function campIcon(name: string, selected: boolean) {
  return L.divIcon({
    className: "",
    html: `<span class="site-pin" style="width:auto;min-width:34px;height:26px;padding:0 6px;border-radius:4px;font-size:12px" data-selected="${selected}">${name}</span>`,
    iconSize: [40, 26],
    iconAnchor: [20, 13],
  });
}

export default function RouteMap(props: RouteMapProps) {
  const {
    route,
    optionIds,
    previewId,
    campsites = [],
    springs = [],
    selectedCampsiteId,
    onSegment,
    onTrailhead,
    onCampsite,
    onTilesLoaded,
    pulseNodeId,
  } = props;
  const tiles = useTileSources();
  // High contrast: darker, thicker trail lines.
  const { contrast } = useSettings();
  const boost = contrast ? 2 : 0;
  const [zoom, setZoom] = useState(12);

  if (tiles.failed) return <RouteMapFallback {...props} />;

  const routeIds = new Set(route?.steps.map((s) => s.segmentId) ?? []);
  const [[s, w], [n, e]] = bounds(network.segments);
  const all = L.latLngBounds([s, w], [n, e]);
  // Open on the main trail area, from the Colorado River to Cave Spring. The long
  // Salt Creek trail to the south is reached by dragging or zooming out.
  const fit = L.latLngBounds(
    network.nodes
      .filter((node) => node.lat >= 38.06)
      .map((node) => [node.lat, node.lon] as [number, number]),
  ).pad(0.06);
  const focusSegments = [
    ...(route?.steps.map((st) => st.segmentId) ?? []),
    ...optionIds,
  ];
  const focusPoints = focusSegments.flatMap(
    (id) => segmentById(network, id).geometry,
  );
  const focus =
    focusPoints.length > 0
      ? L.latLngBounds(focusPoints.map(([la, lo]) => [la, lo]))
      : null;

  return (
    <div className="relative">
      <MapContainer
        bounds={fit}
        maxBounds={all.pad(0.15)}
        maxBoundsViscosity={1}
        minZoom={11}
        maxZoom={17}
        scrollWheelZoom={false}
        className="aspect-[4/5] w-full rounded-sm border border-line sm:aspect-[4/3]"
        aria-label="Topographic map of the curated Needles trail network. Use the lists beside the map to build your route."
      >
        <TileLayer
          key={tiles.source.id}
          url={tiles.source.url}
          subdomains={tiles.source.subdomains ?? []}
          maxNativeZoom={tiles.source.maxNativeZoom}
          maxZoom={17}
          attribution={tiles.source.attribution}
          eventHandlers={{
            tileload: () => {
              tiles.handlers.tileload();
              onTilesLoaded?.();
            },
            tileerror: tiles.handlers.tileerror,
          }}
        />
        <MilesScale />
        <FitToFocus focus={focus} />
        <ZoomWatcher onZoom={setZoom} />
        <ContourOverlay />
        {network.rivers.map((r) => (
          <Polyline
            key={r.name + r.geometry[0].join()}
            positions={r.geometry}
            interactive={false}
            pathOptions={{ color: "#2f74b5", weight: 4, opacity: 0.75 }}
          />
        ))}
        {network.segments.map((seg) => {
          const inRoute = routeIds.has(seg.id);
          const isOption = optionIds.includes(seg.id);
          const isPreview = seg.id === previewId;
          return (
            <Polyline
              key={`${seg.id}-${inRoute}-${isOption}-${isPreview}`}
              positions={seg.geometry}
              pathOptions={{
                color: isPreview
                  ? COLORS.preview
                  : inRoute
                    ? COLORS.route
                    : isOption
                      ? COLORS.option
                      : contrast
                        ? "#2b2d29"
                        : COLORS.base,
                weight:
                  (isPreview ? 8 : inRoute ? 6 : isOption ? 5 : 3) + boost,
                opacity:
                  inRoute || isOption || isPreview || contrast ? 0.95 : 0.55,
                dashArray:
                  isOption && !inRoute && !isPreview ? "8 6" : undefined,
              }}
              eventHandlers={
                isOption && onSegment
                  ? { click: () => onSegment(seg.id) }
                  : undefined
              }
            >
              <Tooltip sticky>{seg.name}</Tooltip>
            </Polyline>
          );
        })}
        {network.nodes.map((node) => {
          const isStart = route?.start === node.id;
          const pickable = !route && node.kind === "trailhead" && onTrailhead;
          return (
            <CircleMarker
              key={`${node.id}-${isStart}-${!!pickable}`}
              center={[node.lat, node.lon]}
              radius={node.kind === "trailhead" ? 8 : 4}
              pathOptions={{
                color: "#22402f",
                weight: 2,
                fillColor:
                  node.kind === "trailhead"
                    ? isStart
                      ? "#a4482a"
                      : "#f4eee2"
                    : "#22402f",
                fillOpacity: 1,
              }}
              eventHandlers={
                pickable ? { click: () => onTrailhead!(node.id) } : undefined
              }
            >
              <Tooltip>{node.name}</Tooltip>
            </CircleMarker>
          );
        })}
        {springs.map((sp) => (
          <CircleMarker
            key={sp.id}
            center={[sp.lat, sp.lon]}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#3b7bbf",
              fillOpacity: 1,
            }}
          >
            {/* Names stay on screen once zoomed in; zoomed out they would overlap. */}
            <Tooltip
              key={zoom >= 14 ? "on" : "off"}
              permanent={zoom >= 14}
              direction="right"
            >
              {sp.name}
            </Tooltip>
          </CircleMarker>
        ))}
        {pulseNodeId && <Pulse nodeId={pulseNodeId} />}
        {PLACE_LABELS.map((p) => {
          const node = network.nodes.find((x) => x.id === p.nodeId);
          return node ? (
            <Marker
              key={p.nodeId}
              position={[node.lat, node.lon]}
              icon={placeIcon(p.text, p.water)}
              interactive={false}
              keyboard={false}
            />
          ) : null;
        })}
        {campsites.map((c) => (
          <Marker
            key={`${c.id}-${c.id === selectedCampsiteId}`}
            position={[c.lat, c.lon]}
            icon={campIcon(c.name, c.id === selectedCampsiteId)}
            title={`Campsite ${c.name}`}
            eventHandlers={
              onCampsite ? { click: () => onCampsite(c.id) } : undefined
            }
          />
        ))}
      </MapContainer>
      {tiles.loading && (
        <p className="pointer-events-none absolute inset-x-0 top-3 z-[500] mx-auto w-fit rounded-sm bg-paper/90 px-3 py-1 text-sm">
          Loading map tiles…
        </p>
      )}
      <Legend />
    </div>
  );
}

export function Legend() {
  return (
    <ul
      className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft"
      aria-label="Map legend"
    >
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-1.5 w-6 rounded bg-forest"
        />{" "}
        Your route
      </li>
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block w-6 border-t-4 border-dashed border-rock"
        />{" "}
        Trails you can take next
      </li>
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-1 w-6 rounded bg-[#6b6f63]/60"
        />{" "}
        Other trails
      </li>
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block size-3 rounded-full border-2 border-forest bg-paper"
        />{" "}
        Trailhead
      </li>
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block size-3 rounded-full bg-[#3b7bbf]"
        />{" "}
        Spring
      </li>
    </ul>
  );
}

/** Used by the fallback to resolve a route's segment geometry. */
export function routeGeometry(route: Route | null) {
  return (
    route?.steps.map((s) => segmentById(network, s.segmentId).geometry) ?? []
  );
}
