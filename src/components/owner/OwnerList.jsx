import React, { useState } from "react";

const typeLabels = { meeting: "Reunião", desk: "Estação", training: "Treinamento" };

const RegisterModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({
    name: "", neighborhood: "", address: "", pricePerHour: "",
    description: "", openHours: "", phone: "", website: "",
    amenities: "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      pricePerHour: Number(form.pricePerHour),
      amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
      lat: -8.0578 + (Math.random() - 0.5) * 0.1,
      lng: -34.8829 + (Math.random() - 0.5) * 0.1,
      rating: 0,
      totalCapacity: 0,
      spaces: [],
      availableSlots: {},
      bookings: [],
      revenue: { thisMonth: 0, lastMonth: 0, thisWeek: 0 },
    });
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
            <label>Comodidades <span className="optional">(separadas por vírgula)</span></label>
            <input name="amenities" placeholder="Wi-Fi, Café, Ar-condicionado" value={form.amenities} onChange={handleChange} />
          </div>
          <button type="submit" className="btn-primary">Registrar espaço</button>
        </form>
      </div>
    </div>
  );
};

const OwnerList = ({ coworkings, user, onSelectCoworking, onLogout }) => {
  const [showRegister, setShowRegister] = useState(false);
  const [cwList, setCwList] = useState(coworkings);

  const handleSave = (newCw) => {
    const id = Math.max(...cwList.map((c) => c.id)) + 1;
    setCwList([...cwList, { ...newCw, id }]);
    setShowRegister(false);
  };

  const totalRevenue = cwList.reduce((s, c) => s + (c.revenue?.thisMonth || 0), 0);
  const totalBookings = cwList.reduce((s, c) => s + (c.bookings?.length || 0), 0);
  const confirmedBookings = cwList.reduce(
    (s, c) => s + (c.bookings?.filter((b) => b.status === "confirmed").length || 0), 0
  );

  return (
    <div className="owner-shell">
      {/* Sidebar nav */}
      <aside className="owner-nav">
        <div className="owner-nav-logo">
          <span className="logo-dot" />
          <span className="logo-text">DiskDesk</span>
        </div>

        <nav className="owner-nav-links">
          <a className="owner-nav-link active" href="#espacos">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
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
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="owner-main">
        <div className="owner-main-header">
          <div>
            <h1 className="owner-page-title">Meus espaços</h1>
            <p className="owner-page-sub">Gerencie seus coworkings e acompanhe as reservas</p>
          </div>
          <button className="btn-primary btn-sm" onClick={() => setShowRegister(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Novo espaço
          </button>
        </div>

        {/* Summary cards */}
        <div className="owner-summary-grid">
          <div className="summary-card">
            <span className="summary-card-label">Espaços ativos</span>
            <span className="summary-card-value">{cwList.length}</span>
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

        {/* Coworking cards */}
        <div className="cw-cards-grid" id="espacos">
          {cwList.map((cw) => {
            const confirmed = cw.bookings?.filter((b) => b.status === "confirmed").length || 0;
            const pending = cw.bookings?.filter((b) => b.status === "pending").length || 0;
            return (
              <div
                key={cw.id}
                className="cw-owner-card"
                onClick={() => onSelectCoworking(cw)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && onSelectCoworking(cw)}
              >
                <div className="cw-owner-card-header">
                  <div>
                    <h3 className="cw-card-name">{cw.name}</h3>
                    <p className="cw-card-addr">{cw.neighborhood} · {cw.address.split(" - ")[0]}</p>
                  </div>
                  <span className="cw-card-price">R$ {cw.pricePerHour}/h</span>
                </div>

                <p className="cw-card-desc">{cw.description}</p>

                <div className="cw-card-spaces">
                  {cw.spaces.map((s) => (
                    <span key={s.id} className="space-chip">{typeLabels[s.type] || s.type} · {s.name}</span>
                  ))}
                  {cw.spaces.length === 0 && <span className="space-chip muted">Nenhum espaço cadastrado</span>}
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
