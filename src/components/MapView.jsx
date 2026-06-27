import React, { useEffect, useRef } from "react";

// We load Leaflet from CDN to avoid build complexity
const MapView = ({ coworkings, selectedId, hoveredId, onSelectCoworking, onBoundsChange }) => {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});
  const onBoundsChangeRef = useRef(onBoundsChange);

  // Keep the latest callback without re-running the map setup effect
  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange;
  }, [onBoundsChange]);

  useEffect(() => {
    if (leafletMapRef.current) return;

    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current, {
      center: [-8.0578, -34.8829],
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    leafletMapRef.current = map;

    // Notify parent of the visible area, so the listing can stay in sync
    const emitBounds = () => {
      const b = map.getBounds();
      onBoundsChangeRef.current?.({
        north: b.getNorth(),
        south: b.getSouth(),
        east: b.getEast(),
        west: b.getWest(),
      });
    };

    map.on("moveend zoomend", emitBounds);
    map.whenReady(emitBounds);

    // Create custom markers
    coworkings.forEach((cw) => {
      const el = document.createElement("div");
      el.className = "cw-pin";
      el.setAttribute("data-id", cw.id);
      el.innerHTML = `
        <div class="pin-pulse"></div>
        <div class="pin-dot">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
        <div class="pin-label">${cw.name}</div>
      `;

      const marker = L.marker([cw.lat, cw.lng], {
        icon: L.divIcon({
          className: "",
          html: el.outerHTML,
          iconSize: [0, 0],
          iconAnchor: [20, 40],
        }),
      }).addTo(map);

      marker.on("click", () => onSelectCoworking(cw));
      markersRef.current[cw.id] = marker;
    });
  }, [coworkings, onSelectCoworking]);

  // Update active pin styling
  useEffect(() => {
    document.querySelectorAll(".cw-pin").forEach((el) => {
      const id = parseInt(el.getAttribute("data-id"));
      if (id === selectedId) {
        el.classList.add("active");
      } else {
        el.classList.remove("active");
      }
    });
  }, [selectedId]);

  // Highlight the pin matching the listing item currently hovered
  useEffect(() => {
    document.querySelectorAll(".cw-pin").forEach((el) => {
      const id = parseInt(el.getAttribute("data-id"));
      el.classList.toggle("hovered", id === hoveredId);
    });
  }, [hoveredId]);

  return <div ref={mapRef} id="map-container" style={{ width: "100%", height: "100%" }} />;
};

export default MapView;
