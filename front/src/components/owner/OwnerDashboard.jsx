import React, { useState, useEffect } from "react";
import { formatDate, getBookingsByCoworking } from "../../data/db";

const statusConfig = {
  confirmed: { label: "Confirmada", cls: "status-confirmed" },
  pending:   { label: "Pendente",   cls: "status-pending"   },
  cancelled: { label: "Cancelada",  cls: "status-cancelled" },
};

const AMENITIES_OPTIONS = [
  "Wi-Fi", "Wi-Fi Gig", "Café", "Café incluso", "Café Premium",
  "Impressora", "Ar-condicionado", "Locker", "Recepção", "Recepção 24h",
  "Estacionamento", "Sala de descanso", "Monitors extras", "Lounge", "Sala VIP", "Videoconferência",
];

const MetricCard = ({ label, value, sub, accent }) => (
  <div className="metric-card">
    <span className="metric-label">{label}</span>
    <span className={`metric-value ${accent ? "accent" : ""}`}>{value}</span>
    {sub && <span className="metric-sub">{sub}</span>}
  </div>
);

const OwnerDashboard = ({ coworking: initial, user, onBack, onLogout, onUpdate }) => {
  const [cw, setCw]         = useState(initial);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing]   = useState(false);
  const [editForm, setEditForm] = useState({ ...initial });
  const [activeTab, setActiveTab] = useState("overview");
  const [saved, setSaved]   = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [newSlotDate, setNewSlotDate] = useState("");
  const [newSlotTime, setNewSlotTime] = useState("");

  // Atualiza bookings do localStorage toda vez que a tab "reservas" é aberta
  useEffect(() => {
    setBookings(getBookingsByCoworking(cw.id));
  }, [cw.id, activeTab]);

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const pending   = bookings.filter((b) => b.status === "pending");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  const filteredBookings = statusFilter === "all" ? bookings
    : bookings.filter((b) => b.status === statusFilter);

  const occupancyRate = bookings.length
    ? Math.round((confirmed.length / bookings.length) * 100) : 0;

  const revenueGrowth = cw.revenue?.lastMonth
    ? Math.round(((cw.revenue.thisMonth - cw.revenue.lastMonth) / cw.revenue.lastMonth) * 100)
    : null;

  const handleEditChange = (e) => setEditForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const toggleAmenity = (a) =>
    setEditForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));

  const handleSaveEdit = () => {
    const patch = { ...editForm, pricePerHour: Number(editForm.pricePerHour) };
    onUpdate(cw.id, patch);        // persiste no localStorage
    setCw((prev) => ({ ...prev, ...patch }));
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const addAvailableSlot = () => {
    if (!newSlotDate || !newSlotTime) return;
    setEditForm((form) => {
      const current = { ...(form.availableSlots || {}) };
      const daySlots = current[newSlotDate] || [];
      const nextSlots = Array.from(new Set([...daySlots, newSlotTime])).sort();
      return { ...form, availableSlots: { ...current, [newSlotDate]: nextSlots } };
    });
    setNewSlotTime("");
  };

  const removeAvailableSlot = (date, time) => {
    setEditForm((form) => {
      const current = { ...(form.availableSlots || {}) };
      const daySlots = (current[date] || []).filter((slot) => slot !== time);
      if (daySlots.length > 0) {
        current[date] = daySlots;
      } else {
        delete current[date];
      }
      return { ...form, availableSlots: current };
    });
  };

  const slotDates = Object.keys(cw.availableSlots || {}).sort();
  const totalSlots = Object.values(cw.availableSlots || {}).flat().length;

  return (
    <div className="owner-shell">
      <aside className="owner-nav">
        <div className="owner-nav-logo">
          <span className="logo-dot" /><span className="logo-text">CoworkHub</span>
        </div>
        <nav className="owner-nav-links">
          <button className="owner-nav-link" onClick={onBack}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Meus espaços
          </button>
          <span className="owner-nav-link active no-hover">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            Dashboard
          </span>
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
            <h1 className="owner-page-title">{cw.name}</h1>
            <p className="owner-page-sub">{cw.neighborhood} · {cw.address?.split(" - ")[0]}</p>
          </div>
          <button
            className={`btn-primary btn-sm ${editing ? "btn-success" : ""}`}
            onClick={editing ? handleSaveEdit : () => setEditing(true)}>
            {editing ? (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 6L9 17l-5-5"/></svg> Salvar</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> Editar espaço</>
            )}
          </button>
        </div>

        {saved && <div className="toast-success">✅ Alterações salvas com sucesso!</div>}

        <div className="dash-tabs">
          {["overview", "reservas", "informacoes"].map((t) => (
            <button key={t} className={`dash-tab ${activeTab === t ? "active" : ""}`}
              onClick={() => setActiveTab(t)}>
              {{ overview: "Visão geral", reservas: "Reservas", informacoes: "Informações" }[t]}
              {t === "reservas" && bookings.length > 0 && (
                <span className="tab-badge">{bookings.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* TAB: Overview */}
        {activeTab === "overview" && (
          <div className="dash-content">
            <div className="metrics-grid">
              <MetricCard label="Reservas confirmadas" value={confirmed.length} sub={`de ${bookings.length} total`} />
              <MetricCard label="Pendentes" value={pending.length} />
              <MetricCard label="Taxa de confirmação" value={`${occupancyRate}%`} accent />
              <MetricCard
                label="Receita este mês"
                value={`R$ ${(cw.revenue?.thisMonth || 0).toLocaleString("pt-BR")}`}
                sub={revenueGrowth !== null ? `${revenueGrowth > 0 ? "+" : ""}${revenueGrowth}% vs mês anterior` : undefined}
                accent />
              <MetricCard label="Horários disponíveis" value={totalSlots} sub="nos próximos dias" />
              <MetricCard label="Avaliação média" value={cw.rating > 0 ? `★ ${cw.rating}` : "—"} />
            </div>

            <div className="dash-section">
              <h3 className="dash-section-title">Receita</h3>
              <div className="revenue-bars">
                {[
                  { label: "Mês anterior", value: cw.revenue?.lastMonth || 0 },
                  { label: "Este mês",     value: cw.revenue?.thisMonth || 0 },
                  { label: "Esta semana",  value: cw.revenue?.thisWeek  || 0 },
                ].map(({ label, value }) => {
                  const max = Math.max(cw.revenue?.thisMonth || 1, cw.revenue?.lastMonth || 1, 1);
                  return (
                    <div key={label} className="rev-bar-row">
                      <span className="rev-bar-label">{label}</span>
                      <div className="rev-bar-track">
                        <div className="rev-bar-fill" style={{ width: `${Math.round((value / max) * 100)}%` }} />
                      </div>
                      <span className="rev-bar-value">R$ {value.toLocaleString("pt-BR")}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="dash-section">
              <h3 className="dash-section-title">Reservas recentes</h3>
              {bookings.length === 0 ? (
                <p className="empty-state">Nenhuma reserva ainda.</p>
              ) : (
                <div className="bookings-table-wrap">
                  <table className="bookings-table">
                    <thead><tr><th>Usuário</th><th>Espaço</th><th>Data</th><th>Hora</th><th>Status</th></tr></thead>
                    <tbody>
                      {bookings.slice(0, 5).map((b) => (
                        <tr key={b.id}>
                          <td>{b.userName}</td>
                          <td>{b.space}</td>
                          <td>{formatDate(b.date)}</td>
                          <td>{b.time}</td>
                          <td><span className={`status-badge ${statusConfig[b.status]?.cls}`}>{statusConfig[b.status]?.label}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: Reservas */}
        {activeTab === "reservas" && (
          <div className="dash-content">
            <div className="booking-filters">
              {[
                { key: "all",       label: "Todas",       count: bookings.length },
                { key: "confirmed", label: "Confirmadas", count: confirmed.length },
                { key: "pending",   label: "Pendentes",   count: pending.length },
                { key: "cancelled", label: "Canceladas",  count: cancelled.length },
              ].map(({ key, label, count }) => (
                <button key={key}
                  className={`filter-chip ${statusFilter === key ? "active" : "inactive"}`}
                  onClick={() => setStatusFilter(key)}>
                  {label} <span className="filter-count">{count}</span>
                </button>
              ))}
            </div>
            {filteredBookings.length === 0 ? (
              <p className="empty-state" style={{ marginTop: 24 }}>Nenhuma reserva nesta categoria.</p>
            ) : (
              <div className="bookings-table-wrap">
                <table className="bookings-table">
                  <thead><tr><th>Usuário</th><th>E-mail</th><th>Espaço</th><th>Data</th><th>Hora</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.userName}</td>
                        <td style={{ color: "var(--text-2)", fontSize: 12 }}>{b.userEmail || "—"}</td>
                        <td>{b.space}</td>
                        <td>{formatDate(b.date)}</td>
                        <td>{b.time}</td>
                        <td><span className={`status-badge ${statusConfig[b.status]?.cls}`}>{statusConfig[b.status]?.label}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: Informações */}
        {activeTab === "informacoes" && (
          <div className="dash-content">
            {editing ? (
              <div className="edit-form">
                <div className="form-row">
                  <div className="form-group"><label>Nome</label><input name="name" value={editForm.name} onChange={handleEditChange} /></div>
                  <div className="form-group"><label>Bairro</label><input name="neighborhood" value={editForm.neighborhood} onChange={handleEditChange} /></div>
                </div>
                <div className="form-group"><label>Endereço</label><input name="address" value={editForm.address} onChange={handleEditChange} /></div>
                <div className="form-row">
                  <div className="form-group"><label>Valor por hora (R$)</label><input name="pricePerHour" type="number" value={editForm.pricePerHour} onChange={handleEditChange} /></div>
                  <div className="form-group"><label>Horário de funcionamento</label><input name="openHours" value={editForm.openHours} onChange={handleEditChange} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Telefone</label><input name="phone" value={editForm.phone} onChange={handleEditChange} /></div>
                  <div className="form-group"><label>Website</label><input name="website" value={editForm.website} onChange={handleEditChange} /></div>
                </div>
                <div className="form-group"><label>Descrição</label><textarea name="description" rows={3} value={editForm.description} onChange={handleEditChange} /></div>
                <div className="form-group">
                  <label>Comodidades</label>
                  <div className="amenity-picker">
                    {AMENITIES_OPTIONS.map((a) => (
                      <button key={a} type="button"
                        className={`amenity-pick-btn ${editForm.amenities?.includes(a) ? "selected" : ""}`}
                        onClick={() => toggleAmenity(a)}>{a}</button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Horários disponíveis</label>
                  <div className="availability-controls">
                    <input type="date" value={newSlotDate} onChange={(e) => setNewSlotDate(e.target.value)} />
                    <input type="time" value={newSlotTime} onChange={(e) => setNewSlotTime(e.target.value)} />
                    <button type="button" className="btn-primary btn-sm" onClick={addAvailableSlot} disabled={!newSlotDate || !newSlotTime}>Adicionar</button>
                  </div>
                  <div className="availability-list">
                    {Object.keys(editForm.availableSlots || {}).sort().map((date) => (
                      <div key={date} className="availability-date-row">
                        <strong>{formatDate(date)}</strong>
                        <div className="availability-times">
                          {(editForm.availableSlots[date] || []).map((time) => (
                            <span key={time} className="time-chip">
                              {time}
                              <button type="button" className="remove-slot-btn" onClick={() => removeAvailableSlot(date, time)} aria-label={`Remover ${time}`}>
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    {Object.keys(editForm.availableSlots || {}).length === 0 && (
                      <p className="empty-state">Nenhum horário configurado ainda.</p>
                    )}
                  </div>
                </div>
                <div className="edit-actions">
                  <button className="btn-primary" onClick={handleSaveEdit}>Salvar alterações</button>
                  <button className="btn-ghost" onClick={() => { setEditForm({ ...cw }); setEditing(false); }}>Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="info-grid">
                {[
                  { label: "Nome",           value: cw.name },
                  { label: "Bairro",         value: cw.neighborhood },
                  { label: "Endereço",       value: cw.address },
                  { label: "Valor por hora", value: `R$ ${cw.pricePerHour},00` },
                  { label: "Funcionamento",  value: cw.openHours || "—" },
                  { label: "Telefone",       value: cw.phone    || "—" },
                  { label: "Website",        value: cw.website  || "—" },
                  { label: "Capacidade",     value: cw.totalCapacity ? `${cw.totalCapacity} pessoas` : "—" },
                ].map(({ label, value }) => (
                  <div key={label} className="info-row">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value}</span>
                  </div>
                ))}
                <div className="info-row info-row-full">
                  <span className="info-label">Descrição</span>
                  <span className="info-value">{cw.description}</span>
                </div>
                <div className="info-row info-row-full">
                  <span className="info-label">Comodidades</span>
                  <div className="amenities" style={{ marginTop: 4 }}>
                    {cw.amenities?.map((a) => <span key={a} className="amenity-tag">{a}</span>)}
                  </div>
                </div>
                <div className="info-row info-row-full">
                  <span className="info-label">Espaços</span>
                  <div style={{ marginTop: 4, display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(!cw.spaces || cw.spaces.length === 0) && <span className="info-value muted">Nenhum espaço cadastrado</span>}
                    {cw.spaces?.map((s) => (
                      <span key={s.id} className="amenity-tag">{s.name} · até {s.capacity} {s.capacity === 1 ? "pessoa" : "pessoas"}</span>
                    ))}
                  </div>
                </div>
                <div className="info-row info-row-full">
                  <span className="info-label">Horários disponíveis</span>
                  <div style={{ marginTop: 4 }}>
                    {slotDates.length === 0 ? (
                      <span className="info-value muted">Nenhum horário configurado</span>
                    ) : (
                      <div className="availability-list">
                        {slotDates.map((date) => (
                          <div key={date} className="availability-date-row">
                            <strong>{formatDate(date)}</strong>
                            <div className="availability-times">
                              {(cw.availableSlots[date] || []).map((time) => (
                                <span key={time} className="time-chip">{time}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default OwnerDashboard;
