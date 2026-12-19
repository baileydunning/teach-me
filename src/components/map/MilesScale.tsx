"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet";
import { useSettings } from "../settings/settings";

const STEPS = [0.1, 0.2, 0.5, 1, 2, 5, 10];
const MAX_WIDTH_PX = 200;

const label = (v: number) => String(Number(v.toFixed(3)));

/**
 * A printed-map style scale bar: four alternating dark and light blocks,
 * labeled 0, the halfway point and the full length, in miles or kilometers
 * depending on the display settings.
 */
export default function MilesScale() {
  const map = useMap();
  const { units } = useSettings();
  useEffect(() => {
    const el = L.DomUtil.create("div", "mi-scale");
    el.setAttribute("aria-hidden", "true");
    const unitM = units === "metric" ? 1000 : 1609.344;
    const unit = units === "metric" ? "km" : "mi";

    const update = () => {
      const y = map.getSize().y / 2;
      const maxMeters = map.distance(
        map.containerPointToLatLng([0, y]),
        map.containerPointToLatLng([MAX_WIDTH_PX, y]),
      );
      const max = maxMeters / unitM;
      const len = [...STEPS].reverse().find((m) => m <= max) ?? STEPS[0];
      const width = Math.round((MAX_WIDTH_PX * len) / max);
      el.style.width = `${width}px`;
      el.innerHTML =
        `<div class="mi-scale-bar"><span></span><span></span><span></span><span></span></div>` +
        `<div class="mi-scale-labels"><span>0</span><span>${label(len / 2)}</span><span>${label(len)} ${unit}</span></div>`;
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
  }, [map, units]);
  return null;
}
