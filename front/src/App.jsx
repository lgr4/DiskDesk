import React, { useState, useCallback, useEffect } from "react";
import LoginPage from "./components/LoginPage";
import MapView from "./components/MapView";
import Sidebar from "./components/Sidebar";
import BookingModal from "./components/BookingModal";
import OwnerList from "./components/owner/OwnerList";
import OwnerDashboard from "./components/owner/OwnerDashboard";
import { initDB, authenticate, getAllCoworkings, getCoworkingsByOwner, createBooking, createCoworking, updateCoworking, getBookingsByCoworking } from "./data/db";
import "./App.css";

// Inicializa o banco na primeira visita
initDB();

// ─── User App (mapa) ─────────────────────────────────────────
function UserApp({ user, onLogout }) {
  const [coworkings, setCoworkings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(null);

  // Recarrega coworkings do localStorage (inclui recém-criados por donos)
  const reload = useCallback(() => {
    setCoworkings(getAllCoworkings());
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Quando o modal confirma, persiste a reserva e atualiza o coworking selecionado
  const handleConfirm = useCallback((bookingData, formData) => {
    const bookingsToCreate = bookingData.slots || [{ date: bookingData.date, time: bookingData.time }];
    bookingsToCreate.forEach(({ date, time }) => {
      createBooking({
        coworkingId: bookingData.coworking.id,
        userId: user.id,
        userName: formData.name,
        userEmail: formData.email,
        userPhone: formData.phone,
        space: bookingData.space.name,
        date,
        time,
        notes: formData.notes,
      });
    });

    // Recarrega dados para o slot sumir da sidebar
    const updated = getAllCoworkings();
    setCoworkings(updated);
    if (selected) {
      setSelected(updated.find((c) => c.id === selected.id) || null);
    }
  }, [user, selected]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-logo">
          <span className="logo-dot" />
          <span className="logo-text">DiskDesk</span>
        </div>
        <div className="topbar-right">
          <div className="topbar-status">
            <span className="status-dot" />
            <span>{coworkings.length} espaços disponíveis em Recife</span>
          </div>
          <div className="topbar-user">
            <div className="topbar-avatar">{user.avatar}</div>
            <span className="topbar-name">{user.name.split(" ")[0]}</span>
            <button className="topbar-logout" onClick={onLogout} title="Sair">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="map-wrapper">
        <MapView
          coworkings={coworkings}
          selectedId={selected?.id}
          onSelectCoworking={(cw) => {
            // Sempre lê a versão mais fresca do localStorage ao clicar
            const fresh = getAllCoworkings().find((c) => c.id === cw.id) || cw;
            setSelected(fresh);
          }}
          sidebarOpen={!!selected}
        />
      </div>

      <div className={`sidebar-wrapper ${selected ? "open" : ""}`}>
        {selected && (
          <Sidebar
            coworking={selected}
            onClose={() => setSelected(null)}
            onBookSlot={setBooking}
          />
        )}
      </div>

      {booking && (
        <BookingModal
          booking={booking}
          onClose={() => setBooking(null)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}

// ─── Owner App ───────────────────────────────────────────────
function OwnerApp({ user, onLogout }) {
  const [coworkings, setCoworkings] = useState([]);
  const [selectedCwId, setSelectedCwId] = useState(null);

  const reload = useCallback(() => {
    setCoworkings(getCoworkingsByOwner(user.id));
  }, [user.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const handleCreate = useCallback((data) => {
    createCoworking(user.id, data);
    reload();
  }, [user.id, reload]);

  const handleUpdate = useCallback((id, patch) => {
    updateCoworking(id, patch);
    reload();
  }, [reload]);

  // Sempre busca a versão fresca do coworking selecionado (com bookings atualizados)
  const selectedCw = selectedCwId
    ? (() => {
        const base = coworkings.find((c) => c.id === selectedCwId);
        if (!base) return null;
        return { ...base, bookings: getBookingsByCoworking(selectedCwId) };
      })()
    : null;

  if (selectedCw) {
    return (
      <OwnerDashboard
        coworking={selectedCw}
        user={user}
        onBack={() => { reload(); setSelectedCwId(null); }}
        onLogout={onLogout}
        onUpdate={handleUpdate}
      />
    );
  }

  return (
    <OwnerList
      coworkings={coworkings.map((cw) => ({
        ...cw,
        bookings: getBookingsByCoworking(cw.id),
      }))}
      user={user}
      onSelectCoworking={(cw) => setSelectedCwId(cw.id)}
      onLogout={onLogout}
      onCreate={handleCreate}
    />
  );
}

// ─── Root ────────────────────────────────────────────────────
function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = useCallback((email, password) => {
    return authenticate(email, password);
  }, []);

  const handleLogout = useCallback(() => setCurrentUser(null), []);

  if (!currentUser) return <LoginPage onLogin={setCurrentUser} authenticate={handleLogin} />;
  if (currentUser.role === "owner") return <OwnerApp user={currentUser} onLogout={handleLogout} />;
  return <UserApp user={currentUser} onLogout={handleLogout} />;
}

export default App;
