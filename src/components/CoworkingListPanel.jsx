import React from "react";

const StarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

// Left-hand listing of coworkings currently visible on the map.
// Mirrors the "results list" pattern from Google Maps, restyled with
// the app's own surface/accent tokens to match the rest of the product.
const CoworkingListPanel = ({ coworkings, totalCount, onSelect, onHover }) => {
  const count = coworkings.length;

  return (
    <aside className="list-panel">
      <div className="list-panel-header">
        <h2 className="list-panel-title">Coworkings nesta área</h2>
        <span className="list-panel-count">
          {count === 0
            ? `Nenhum dos ${totalCount} espaços está visível`
            : `${count} de ${totalCount} espaço${totalCount === 1 ? "" : "s"} visível${count === 1 ? "" : "eis"}`}
        </span>
      </div>

      <div className="list-panel-items">
        {count === 0 ? (
          <p className="list-panel-empty">
            Nenhum coworking dentro da área visível do mapa. Tente afastar o zoom ou mover o mapa.
          </p>
        ) : (
          coworkings.map((cw) => (
            <button
              key={cw.id}
              className="list-item"
              onClick={() => onSelect(cw)}
              onMouseEnter={() => onHover(cw.id)}
              onMouseLeave={() => onHover(null)}
            >
              <div className="list-item-top">
                <h3 className="list-item-name">{cw.name}</h3>
                <span className="list-item-rating">
                  <StarIcon /> {cw.rating}
                </span>
              </div>
              <p className="list-item-address">
                {cw.neighborhood} · {cw.address.split(" - ")[0]}
              </p>
              <div className="list-item-bottom">
                <span className="list-item-price">
                  R$ {cw.pricePerHour}
                  <span>/hora</span>
                </span>
                <span className="list-item-amenities">{cw.amenities.slice(0, 3).join(" · ")}</span>
              </div>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};

export default CoworkingListPanel;
