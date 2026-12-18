"use client";

import { useEffect, useRef, useState } from "react";

export type TileSource = {
  id: string;
  name: string;
  url: string;
  subdomains?: string[];
  maxNativeZoom: number;
  attribution: string;
};

const OSM_TRAILS = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors (trails, ODbL)';

/**
 * Real topographic basemaps, tried in order. USGS Topo (The National Map) is
 * public domain, needs no key, and shows contours, shaded relief, drainages,
 * springs and named landmarks. OpenTopoMap is the backup.
 */
export const TILE_SOURCES: TileSource[] = [
  {
    id: "usgs-topo",
    name: "USGS Topo",
    url: "https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}",
    maxNativeZoom: 16,
    attribution: `Map: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map">USGS The National Map</a> | ${OSM_TRAILS}`,
  },
  {
    id: "opentopomap",
    name: "OpenTopoMap",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    subdomains: ["a", "b", "c"],
    maxNativeZoom: 17,
    attribution: `Map data: &copy; OpenStreetMap contributors, SRTM | Style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA) | ${OSM_TRAILS}`,
  },
];

const TIMEOUT_MS = 8000;
const MAX_ERRORS = 4;

/**
 * Tracks which tile source is in use. Several errors, or no tile within the
 * timeout, moves to the next source; when none are left, `failed` is true and
 * the caller shows its local fallback map.
 */
export function useTileSources() {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const errors = useRef(0);

  const failed = index >= TILE_SOURCES.length;
  const source = TILE_SOURCES[Math.min(index, TILE_SOURCES.length - 1)];

  useEffect(() => {
    if (loaded || failed) return;
    errors.current = 0;
    const timer = window.setTimeout(() => setIndex((i) => i + 1), TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [loaded, failed, index]);

  return {
    source,
    loading: !loaded && !failed,
    failed,
    handlers: {
      tileload: () => setLoaded(true),
      tileerror: () => {
        if (loaded) return;
        errors.current += 1;
        if (errors.current === MAX_ERRORS) setIndex((i) => i + 1);
      },
    },
  };
}
