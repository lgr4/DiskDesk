import React, { useState } from "react";
import { formatDate } from "../data/coworkings";

const StarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const amenityIcons = {
  "Wi-Fi": "📶",
  "Wi-Fi Gig": "⚡",
  "Café": "☕",
  "Café incluso": "☕",
  "Café Premium": "☕",
  "Impressora": "🖨️",
  "Ar-condicionado": "❄️",
  "Locker": "🔒",
  "Recepção": "🏢",
  "Recepção 24h": "🏢",
  "Estacionamento": "🚗",
  "Sala de descanso": "🛋️",
  "Monitors extras": "🖥️",
  "Lounge": "🛋️",
  "Sala VIP": "⭐",
  "Videoconferência": "📹",
};

const typeLabels = {
  meeting: "Sala de Reunião",
  desk: "Estação Individual",
  training: "Sala de Treinamento",
};

const Sidebar = ({ coworking, onClose, onBookSlot }) => {
  const dates = Object.keys(coworking.availableSlots);
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [selectedSpace, setSelectedSpace] = useState(coworking.spaces[0].id);

  const slots = coworking.availableSlots[selectedDate] || [];

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-header-top">
          <div>
            <h2 className="sidebar-name">{coworking.name}</h2>
            <p className="sidebar-neighborhood">{coworking.neighborhood} · {coworking.address.split(" - ")[0]}</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Fechar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="sidebar-meta">
          <span className="rating-badge">
            <StarIcon /> {coworking.rating}
          </span>
          <span className="price-badge">
            R$ {coworking.pricePerHour}<span>/hora</span>
          </span>
        </div>

        <p className="sidebar-description">{coworking.description}</p>

        <div className="amenities">
          {coworking.amenities.map((a) => (
            <span key={a} className="amenity-tag">
              {amenityIcons[a] || "•"} {a}
            </span>
          ))}
        </div>
      </div>

      {/* Space selector */}
      <div className="sidebar-section">
        <h3 className="section-title">Espaço</h3>
        <div className="space-list">
          {coworking.spaces.map((s) => (
            <button
              key={s.id}
              className={`space-btn ${selectedSpace === s.id ? "active" : ""}`}
              onClick={() => setSelectedSpace(s.id)}
            >
              <span className="space-type">{typeLabels[s.type] || s.type}</span>
              <span className="space-name">{s.name}</span>
              <span className="space-capacity">até {s.capacity} {s.capacity === 1 ? "pessoa" : "pessoas"}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Date selector */}
      <div className="sidebar-section">
        <h3 className="section-title">Data</h3>
        <div className="date-list">
          {dates.map((d) => (
            <button
              key={d}
              className={`date-btn ${selectedDate === d ? "active" : ""}`}
              onClick={() => setSelectedDate(d)}
            >
              {formatDate(d)}
            </button>
          ))}
        </div>
      </div>

      {/* Time slots */}
      <div className="sidebar-section">
        <h3 className="section-title">Horários disponíveis</h3>
        {slots.length === 0 ? (
          <p className="no-slots">Nenhum horário disponível nesta data.</p>
        ) : (
          <div className="slots-grid">
            {slots.map((slot) => (
              <button
                key={slot}
                className="slot-btn"
                onClick={() =>
                  onBookSlot({
                    coworking,
                    date: selectedDate,
                    time: slot,
                    spaceId: selectedSpace,
                    space: coworking.spaces.find((s) => s.id === selectedSpace),
                  })
                }
              >
                {slot}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
