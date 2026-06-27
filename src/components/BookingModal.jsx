import React, { useState } from "react";
import { formatDate } from "../data/coworkings";

const BookingModal = ({ booking, onClose, onConfirm }) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const { coworking, date, time, space } = booking;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSubmitted(true);
    onConfirm({ ...booking, ...form });
  };

  if (submitted) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-success">
            <div className="success-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3D5A80" strokeWidth="2.5" strokeLinecap="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h2 className="success-title">Reserva confirmada!</h2>
            <p className="success-sub">
              Enviamos os detalhes para <strong>{form.email}</strong>
            </p>
            <div className="success-card">
              <div className="success-row">
                <span>Local</span>
                <strong>{coworking.name}</strong>
              </div>
              <div className="success-row">
                <span>Espaço</span>
                <strong>{space.name}</strong>
              </div>
              <div className="success-row">
                <span>Data</span>
                <strong>{formatDate(date)}</strong>
              </div>
              <div className="success-row">
                <span>Horário</span>
                <strong>{time}</strong>
              </div>
              <div className="success-row">
                <span>Valor</span>
                <strong>R$ {coworking.pricePerHour},00</strong>
              </div>
            </div>
            <button className="btn-primary" onClick={onClose}>
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Reservar espaço</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Booking summary */}
        <div className="booking-summary">
          <div className="summary-row">
            <span className="summary-label">Local</span>
            <span className="summary-value">{coworking.name} · {coworking.neighborhood}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Espaço</span>
            <span className="summary-value">{space.name}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Data e hora</span>
            <span className="summary-value">{formatDate(date)} às {time}</span>
          </div>
          <div className="summary-row highlight">
            <span className="summary-label">Total</span>
            <span className="summary-value price">R$ {coworking.pricePerHour},00 / hora</span>
          </div>
        </div>

        {/* Form */}
        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nome completo</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Seu nome"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Telefone</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="(81) 99999-0000"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="notes">Observações <span className="optional">(opcional)</span></label>
            <textarea
              id="notes"
              name="notes"
              placeholder="Equipamentos necessários, configuração da sala..."
              value={form.notes}
              onChange={handleChange}
              rows={3}
            />
          </div>
          <button
            type="submit"
            className={`btn-primary ${loading ? "loading" : ""}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Confirmando...
              </>
            ) : (
              "Confirmar reserva"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
