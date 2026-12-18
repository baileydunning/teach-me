"use client";

import { LayersControl, WMSTileLayer } from "react-leaflet";

/**
 * Bold contour lines and elevation labels from the USGS National Map contour
 * service, drawn over the basemap so contour spacing is easy to read. The
 * layer control in the corner lets learners switch it off to compare.
 * WMS layers 2-16 are the large-scale contours and labels; 18-26 cover the
 * medium scales, so bold lines show at every zoom.
 */
export default function ContourOverlay() {
  return (
    <LayersControl position="topright">
      <LayersControl.Overlay checked name="Bold contour lines (USGS)">
        <WMSTileLayer
          url="https://carto.nationalmap.gov/arcgis/services/contours/MapServer/WMSServer"
          layers="2,3,4,6,7,8,10,11,12,14,15,16,18,19,20,21,23,24,25,26"
          format="image/png"
          transparent
          version="1.1.1"
          opacity={0.85}
          attribution='Contours: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map">USGS</a>'
        />
      </LayersControl.Overlay>
    </LayersControl>
  );
}
