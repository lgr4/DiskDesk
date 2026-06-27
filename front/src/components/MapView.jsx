import React, { useEffect, useRef } from "react";

// We load Leaflet from CDN to avoid build complexity
const MapView = ({ coworkings, selectedId, onSelectCoworking }) => {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (leafletMapRef.current) return;

    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current, {
      center: [-8.0578, -34.8829],
      zoom: 17,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    leafletMapRef.current = map;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          map.flyTo([latitude, longitude], 17, { duration: 3 });

          L.circleMarker([latitude, longitude], {
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.5,
            radius: 8
          }).addTo(map).bindPopup("Você está aqui!");
        },
        (error) => {
          console.warn("Usuário negou a localização ou ocorreu um erro:", error.message);
        }
      );
    }
  }, []); // <-- Array vazio: roda só na montagem

  // 2. Desenha os marcadores quando a lista de coworkings carrega/atualiza
  useEffect(() => {
    const map = leafletMapRef.current;
    const L = window.L;
    
    if (!map || !L || !coworkings || coworkings.length === 0) return;

    // Função que avalia o que está na tela e atualiza os pinos
    const updateVisibleMarkers = () => {
      const bounds = map.getBounds(); // Pega os limites visíveis do mapa na tela

      coworkings.forEach((cw) => {
        const isVisible = bounds.contains([cw.lat, cw.lng]);
        const existingMarker = markersRef.current[cw.id];

        if (isVisible && !existingMarker) {
          // 1. Está dentro da tela e AINDA NÃO tem marcador: CRIA O PINO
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
          markersRef.current[cw.id] = marker; // Salva na referência

        } else if (!isVisible && existingMarker) {
          // 2. Saiu da tela e TEM marcador: APAGA O PINO para poupar memória
          map.removeLayer(existingMarker);
          delete markersRef.current[cw.id];
        }
      });
      
      // (Opcional) Reaplica a classe "active" no pino selecionado, se ele estiver visível
      if (selectedId && markersRef.current[selectedId]) {
        const el = markersRef.current[selectedId].getElement();
        if (el) el.classList.add("active");
      }
    };

    // Executa a primeira vez para desenhar os que já começam na tela
    updateVisibleMarkers();

    // Escuta toda vez que o usuário terminar de mover ou dar zoom no mapa
    map.on("moveend", updateVisibleMarkers);

    // Limpa o evento de escuta se o componente for desmontado ou a lista atualizar
    return () => {
      map.off("moveend", updateVisibleMarkers);
    };
  }, [coworkings, selectedId, onSelectCoworking]);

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

  return <div ref={mapRef} id="map-container" style={{ width: "100%", height: "100%" }} />;
};

export default MapView;
