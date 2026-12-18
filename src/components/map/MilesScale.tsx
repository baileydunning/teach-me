"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet";

const STEPS_MI = [0.1, 0.2, 0.5, 1, 2, 5];
const MAX_WIDTH_PX = 200;

const label = (mi: number) => String(Number(mi.toFixed(3)));

/**
 * A printed-map style scale bar in miles: four alternating dark and light
 * blocks, labeled 0, the halfway point and the full length.
 */
export default function MilesScale() {
  const map = useMap();
  useEffect(() => {
    const el = L.DomUtil.create("div", "mi-scale");
    el.setAttribute("aria-hidden", "true");

    const update = () => {
      const y = map.getSize().y / 2;
      const maxMeters = map.distance(
        map.containerPointToLatLng([0, y]),
        map.containerPointToLatLng([MAX_WIDTH_PX, y]),
      );
      const maxMiles = maxMeters / 1609.344;
      const miles =
        [...STEPS_MI].reverse().find((m) => m <= maxMiles) ?? STEPS_MI[0];
      const width = Math.round((MAX_WIDTH_PX * miles) / maxMiles);
      el.style.width = `${width}px`;
      el.innerHTML =
        `<div class="mi-scale-bar"><span></span><span></span><span></span><span></span></div>` +
        `<div class="mi-scale-labels"><span>0</span><span>${label(miles / 2)}</span><span>${label(miles)} mi</span></div>`;
    };

    const Control = L.Control.extend({ onAdd: () => el });
    const control = new Control({ position: "bottomleft" });
    control.addTo(map);
    update();
    map.on("zoomend moveend resize", update);
    return () => {
      map.off("zoomend moveend resize", update);
      control.remove();
    };
  }, [map]);
  return null;
}
