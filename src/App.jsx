import React, { useState, useCallback, useMemo } from "react";
import LoginPage from "./components/LoginPage";
import MapView from "./components/MapView";
import Sidebar from "./components/Sidebar";
import CoworkingListPanel from "./components/CoworkingListPanel";
import BookingModal from "./components/BookingModal";
import OwnerList from "./components/owner/OwnerList";
import OwnerDashboard from "./components/owner/OwnerDashboard";
import { coworkings } from "./data/coworkings";
import "./App.css";

function UserApp({ user, onLogout }) {
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(null);
  const [mapBounds, setMapBounds] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  // Coworkings within the area of the map that's currently visible.
  // Falls back to the full list before the map reports its first bounds.
  const visibleCoworkings = useMemo(() => {
    if (!mapBounds) return coworkings;
    return coworkings.filter(
      (cw) =>
        cw.lat <= mapBounds.north &&
        cw.lat >= mapBounds.south &&
        cw.lng <= mapBounds.east &&
        cw.lng >= mapBounds.west
    );
  }, [mapBounds]);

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
          hoveredId={hoveredId}
          onSelectCoworking={setSelected}
          onBoundsChange={setMapBounds}
        />
      </div>

      <div className={`list-panel-wrapper ${selected ? "" : "open"}`}>
        <CoworkingListPanel
          coworkings={visibleCoworkings}
          totalCount={coworkings.length}
          onSelect={setSelected}
          onHover={setHoveredId}
        />
      </div>

      <div className={`sidebar-wrapper ${selected ? "open" : ""}`}>
        {selected && (
          <Sidebar coworking={selected} onClose={() => setSelected(null)} onBookSlot={setBooking} />
        )}
      </div>

      {booking && (
        <BookingModal booking={booking} onClose={() => setBooking(null)} onConfirm={() => {}} />
      )}
    </div>
  );
}

function OwnerApp({ user, onLogout }) {
  const [selectedCw, setSelectedCw] = useState(null);
  const ownedCws = coworkings.filter((c) => user.ownedCoworkingIds?.includes(c.id));

  if (selectedCw) {
    return (
      <OwnerDashboard
        coworking={selectedCw}
        user={user}
        onBack={() => setSelectedCw(null)}
        onLogout={onLogout}
      />
    );
  }

  return (
    <OwnerList
      coworkings={ownedCws}
      user={user}
      onSelectCoworking={setSelectedCw}
      onLogout={onLogout}
    />
  );
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = useCallback((user) => setCurrentUser(user), []);
  const handleLogout = useCallback(() => setCurrentUser(null), []);

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;
  if (currentUser.role === "owner") return <OwnerApp user={currentUser} onLogout={handleLogout} />;
  return <UserApp user={currentUser} onLogout={handleLogout} />;
}

export default App;
