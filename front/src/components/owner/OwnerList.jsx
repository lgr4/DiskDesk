import React, { useState } from "react";

const typeLabels = { meeting: "Reunião", desk: "Estação", training: "Treinamento" };

const AMENITIES_OPTIONS = [
  "Wi-Fi", "Wi-Fi Gig", "Café", "Café incluso", "Café Premium",
  "Impressora", "Ar-condicionado", "Locker", "Recepção", "Recepção 24h",
  "Estacionamento", "Sala de descanso", "Monitors extras", "Lounge", "Sala VIP", "Videoconferência",
];

const RegisterModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({
    name: "", neighborhood: "", address: "", pricePerHour: "",
    description: "", openHours: "", phone: "", website: "",
  });
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleAmenity = (a) =>
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    let finalLat = -8.0578; // Fallback para o centro do Recife
    let finalLng = -34.8829; // Fallback para o centro do Recife

    try {
      // Faz a busca na API do OpenStreetMap (Nominatim)
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(form.address)}`;
      const response = await fetch(url);
      const data = await response.json();

      // Se a API encontrar resultados, pegamos o primeiro
      if (data && data.length > 0) {
        finalLat = parseFloat(data[0].lat);
        finalLng = parseFloat(data[0].lon);
      } else {
        // Opcional: Avisar o usuário se o endereço não foi encontrado com precisão
        console.warn("Endereço não encontrado exatamente. Usando coordenadas padrão.");
      }
    } catch (error) {
      console.error("Erro ao buscar coordenadas:", error);
    }

    // Agora salvamos com as coordenadas reais (ou o fallback em caso de erro)
    onSave({
      ...form,
      pricePerHour: Number(form.pricePerHour),
      amenities: selectedAmenities,
      lat: finalLat,
      lng: finalLng,
    });
    
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Registrar novo coworking</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form className="booking-form" onSubmit={handleSubmit} style={{ padding: "0 20px 20px" }}>
          <div className="form-row">
            <div className="form-group">
              <label>Nome do espaço</label>
              <input name="name" placeholder="Ex: Hub Central" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Bairro</label>
              <input name="neighborhood" placeholder="Ex: Boa Viagem" value={form.neighborhood} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label>Endereço completo</label>
            <input name="address" placeholder="Rua, número - Bairro, Cidade" value={form.address} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Valor por hora (R$)</label>
              <input name="pricePerHour" type="number" placeholder="35" value={form.pricePerHour} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Horário de funcionamento</label>
              <input name="openHours" placeholder="08:00 – 20:00" value={form.openHours} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label>Descrição</label>
            <textarea name="description" rows={3} placeholder="Descreva o espaço..." value={form.description} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Telefone</label>
              <input name="phone" placeholder="(81) 99999-0000" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Website <span className="optional">(opcional)</span></label>
              <input name="website" placeholder="seusite.com.br" value={form.website} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Comodidades</label>
            <div className="amenity-picker">
              {AMENITIES_OPTIONS.map((a) => (
                <button key={a} type="button"
                  className={`amenity-pick-btn ${selectedAmenities.includes(a) ? "selected" : ""}`}
                  onClick={() => toggleAmenity(a)}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <><span className="spinner" /> Salvando...</> : "Registrar espaço"}
          </button>
        </form>
      </div>
    </div>
  );
};

const OwnerList = ({ coworkings, user, onSelectCoworking, onLogout, onCreate }) => {
  const [showRegister, setShowRegister] = useState(false);
  const [justCreated, setJustCreated] = useState(null);

  const handleSave = (data) => {
    onCreate(data);
    setJustCreated(data.name || "Novo espaço");
    setShowRegister(false);
    setTimeout(() => setJustCreated(null), 4000);
  };

  const totalRevenue = coworkings.reduce((s, c) => s + (c.revenue?.thisMonth || 0), 0);
  const totalBookings = coworkings.reduce((s, c) => s + (c.bookings?.length || 0), 0);
  const confirmedBookings = coworkings.reduce(
    (s, c) => s + (c.bookings?.filter((b) => b.status === "confirmed").length || 0), 0
  );

  return (
    <div className="owner-shell">
      <aside className="owner-nav">
        <div className="owner-nav-logo">
          <span className="logo-dot" /><span className="logo-text">CoworkHub</span>
        </div>
        <nav className="owner-nav-links">
          <a className="owner-nav-link active" href="#espacos">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            Meus espaços
          </a>
        </nav>
        <div className="owner-nav-user">
          <div className="owner-avatar">{user.avatar}</div>
          <div className="owner-user-info">
            <span className="owner-user-name">{user.name}</span>
            <span className="owner-user-role">Proprietário</span>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Sair">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
            </svg>
          </button>
        </div>
      </aside>

      <main className="owner-main">
        <div className="owner-main-header">
          <div>
            <h1 className="owner-page-title">Meus espaços</h1>
            <p className="owner-page-sub">Gerencie seus coworkings e acompanhe as reservas</p>
          </div>
          <button className="btn-primary btn-sm" onClick={() => setShowRegister(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo espaço
          </button>
        </div>

        {justCreated && (
          <div className="toast-success">
            ✅ <strong>{justCreated}</strong> registrado com sucesso e já aparece no mapa!
          </div>
        )}

        <div className="owner-summary-grid">
          <div className="summary-card">
            <span className="summary-card-label">Espaços ativos</span>
            <span className="summary-card-value">{coworkings.length}</span>
            <span className="summary-card-icon">🏢</span>
          </div>
          <div className="summary-card">
            <span className="summary-card-label">Total de reservas</span>
            <span className="summary-card-value">{totalBookings}</span>
            <span className="summary-card-icon">📅</span>
          </div>
          <div className="summary-card">
            <span className="summary-card-label">Confirmadas</span>
            <span className="summary-card-value accent">{confirmedBookings}</span>
            <span className="summary-card-icon">✅</span>
          </div>
          <div className="summary-card">
            <span className="summary-card-label">Receita no mês</span>
            <span className="summary-card-value accent">R$ {totalRevenue.toLocaleString("pt-BR")}</span>
            <span className="summary-card-icon">💰</span>
          </div>
        </div>

        <div className="cw-cards-grid" id="espacos">
          {coworkings.map((cw) => {
            const confirmed = cw.bookings?.filter((b) => b.status === "confirmed").length || 0;
            const pending = cw.bookings?.filter((b) => b.status === "pending").length || 0;
            return (
              <div key={cw.id} className="cw-owner-card"
                onClick={() => onSelectCoworking(cw)} role="button" tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && onSelectCoworking(cw)}>
                <div className="cw-owner-card-header">
                  <div>
                    <h3 className="cw-card-name">{cw.name}</h3>
                    <p className="cw-card-addr">{cw.neighborhood} · {cw.address?.split(" - ")[0]}</p>
                  </div>
                  <span className="cw-card-price">R$ {cw.pricePerHour}/h</span>
                </div>
                <p className="cw-card-desc">{cw.description}</p>
                <div className="cw-card-spaces">
                  {cw.spaces?.map((s) => (
                    <span key={s.id} className="space-chip">{typeLabels[s.type] || s.type} · {s.name}</span>
                  ))}
                  {(!cw.spaces || cw.spaces.length === 0) && (
                    <span className="space-chip muted">Nenhum espaço cadastrado</span>
                  )}
                </div>
                <div className="cw-card-stats">
                  <div className="cw-stat">
                    <span className="cw-stat-n">{confirmed}</span>
                    <span className="cw-stat-l">confirmadas</span>
                  </div>
                  <div className="cw-stat">
                    <span className="cw-stat-n warn">{pending}</span>
                    <span className="cw-stat-l">pendentes</span>
                  </div>
                  <div className="cw-stat">
                    <span className="cw-stat-n accent">R$ {(cw.revenue?.thisMonth || 0).toLocaleString("pt-BR")}</span>
                    <span className="cw-stat-l">este mês</span>
                  </div>
                </div>
                <div className="cw-card-footer">
                  <span className="cw-rating">★ {cw.rating > 0 ? cw.rating : "—"}</span>
                  <span className="cw-open">{cw.openHours || "—"}</span>
                  <span className="btn-ghost-sm">Ver dashboard →</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showRegister && (
        <RegisterModal onClose={() => setShowRegister(false)} onSave={handleSave} />
      )}
    </div>
  );
};

export default OwnerList;
