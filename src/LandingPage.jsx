import React from "react";
import { Sparkles, Search, MapPin, Plus, Heart, Users, ShieldCheck } from "lucide-react";
import { FONT_IMPORT, EB_ORANGE, AREAS, CATEGORIES, ConnectionLine } from "./Shared";

const STEPS = [
  {
    icon: Heart,
    title: "Tell us who you're into",
    body: "Interests, area, age range, what you're looking for — takes under a minute.",
  },
  {
    icon: Search,
    title: "Get matched to real events",
    body: "Not a feed of strangers — a ranked list of singles-friendly mixers near you, with a reason for every match.",
  },
  {
    icon: Users,
    title: "Meet in person",
    body: "RSVP, get a reminder, check in when you arrive. The conversation happens in the room, not the chat.",
  },
];

function EventPreviewCard({ event, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left",
        background: "#2A1F35",
        border: "1px solid #3D2E4A",
        borderRadius: 14,
        padding: 16,
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <p style={{ fontFamily: "Fraunces, serif", fontSize: 16, color: "#F7EFE3", margin: 0, minWidth: 0 }}>
          {event.title}
        </p>
        <span
          style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 10.5,
            fontWeight: 700,
            color: event.isPaid ? "#F2665B" : "#B8A9C4",
            border: `1px solid ${event.isPaid ? "rgba(242,102,91,0.4)" : "#3D2E4A"}`,
            padding: "2px 8px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {event.isPaid ? `KES ${event.price}` : "Free"}
        </span>
      </div>
      <p
        style={{
          fontFamily: "Manrope, sans-serif",
          fontSize: 12.5,
          color: "#B8A9C4",
          margin: 0,
          display: "flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        <MapPin size={12} /> {event.area} &middot; {event.when}
      </p>
      {event.tags?.[0] && (
        <span
          style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 10.5,
            color: "#E8A33D",
            background: "rgba(232,163,61,0.12)",
            border: "1px solid rgba(232,163,61,0.35)",
            padding: "2px 8px",
            borderRadius: 999,
            alignSelf: "flex-start",
          }}
        >
          {event.tags[0]}
        </span>
      )}
    </button>
  );
}

export default function LandingPage({
  authed,
  userEmail,
  events = [],
  eventsLoading,
  onFindEvents,
  onSignUp,
  onLogIn,
  onSignOut,
}) {
  const upcoming = events.slice(0, 3);

  return (
    <div style={{ minHeight: "100vh", background: "#1E1526", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <style>{FONT_IMPORT}</style>

      {/* top nav */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "14px 32px",
          borderBottom: "1px solid #3D2E4A",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={20} color={EB_ORANGE} />
          <span style={{ fontFamily: "Fraunces, serif", fontSize: 21, color: "#F7EFE3" }}>Kutana</span>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            border: "1px solid #3D2E4A",
            borderRadius: 999,
            overflow: "hidden",
            maxWidth: 560,
            minWidth: 220,
            background: "#2A1F35",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", flex: 1.4, minWidth: 0 }}>
            <Search size={16} color="#B8A9C4" />
            <input
              placeholder="Search singles events"
              style={{
                border: "none",
                outline: "none",
                fontSize: 14,
                width: "100%",
                fontFamily: "Arial, sans-serif",
                background: "transparent",
                color: "#F7EFE3",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", borderLeft: "1px solid #3D2E4A" }}>
            <MapPin size={15} color="#F7EFE3" />
            <span style={{ fontSize: 14, color: "#F7EFE3" }}>Nairobi</span>
          </div>
          <button
            onClick={onFindEvents}
            style={{
              background: EB_ORANGE,
              border: "none",
              width: 38,
              height: 38,
              borderRadius: "50%",
              margin: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <Search size={15} color="#1E1526" />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22, marginLeft: "auto" }}>
          <button
            onClick={onSignUp}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#B8A9C4",
              fontSize: 12,
            }}
          >
            <Plus size={18} color="#B8A9C4" />
            Host an event
          </button>

          {authed ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: "#3D2E4A",
                  color: "#F7EFE3",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {userEmail?.[0]?.toUpperCase() || "K"}
              </div>
              <span style={{ fontSize: 13.5, color: "#F7EFE3" }}>{userEmail}</span>
              <button onClick={onSignOut} style={{ background: "none", border: "none", cursor: "pointer", color: "#B8A9C4", fontSize: 13 }}>
                Sign out
              </button>
            </div>
          ) : (
            <>
              <button onClick={onLogIn} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#F7EFE3", fontWeight: 600 }}>
                Log in
              </button>
              <button
                onClick={onSignUp}
                style={{
                  background: "transparent",
                  border: "1px solid #E8A33D",
                  borderRadius: 999,
                  padding: "8px 18px",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#E8A33D",
                }}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>

      {/* hero */}
      <div
        style={{
          position: "relative",
          minHeight: 420,
          background: "linear-gradient(120deg,#1E1526 0%,#3D2231 55%,#5C2E24 100%)",
          display: "flex",
          alignItems: "center",
          padding: "48px 56px",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", zIndex: 2, maxWidth: 560 }}>
          <span
            style={{
              display: "inline-block",
              background: "#F7EFE3",
              color: "#1E1526",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.04em",
              padding: "4px 10px",
              marginBottom: 14,
            }}
          >
            MEET SOMEONE NEW
          </span>
          <p style={{ margin: 0, fontFamily: "Manrope, sans-serif", fontSize: 38, fontWeight: 800, lineHeight: 1.15 }}>
            <span style={{ background: "#E8A33D", color: "#1E1526", padding: "2px 8px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
              FROM SUNDOWNER MIXERS
            </span>
            <br />
            <span style={{ background: "#F2665B", color: "#1E1526", padding: "2px 8px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", marginTop: 6, display: "inline-block" }}>
              TO SPEED DATES
            </span>
          </p>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 14.5, color: "#B8A9C4", maxWidth: 420, margin: "16px 0 0", lineHeight: 1.6 }}>
            Ranked, interest-matched singles events — on a smartphone or a basic phone. No swiping, no chatting for weeks. Just a reason to show up.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
            <button
              onClick={onFindEvents}
              style={{
                background: "#F7EFE3",
                color: "#1E1526",
                border: "none",
                borderRadius: 999,
                padding: "13px 26px",
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Find singles events
            </button>
            <button
              onClick={onSignUp}
              style={{
                background: "transparent",
                color: "#F7EFE3",
                border: "1px solid rgba(247,239,227,0.4)",
                borderRadius: 999,
                padding: "13px 26px",
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Host an event
            </button>
          </div>
        </div>

        {/* decorative connection nodes — echoes the app's signature motif */}
        <svg
          width="360"
          height="360"
          viewBox="0 0 360 360"
          style={{ position: "absolute", right: -20, top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}
        >
          <circle cx="80" cy="90" r="5" fill="#E8A33D" />
          <circle cx="260" cy="60" r="4" fill="#F2665B" />
          <circle cx="300" cy="180" r="6" fill="#E8A33D" />
          <circle cx="120" cy="260" r="4" fill="#F2665B" />
          <circle cx="230" cy="290" r="5" fill="#E8A33D" />
          <line x1="80" y1="90" x2="260" y2="60" stroke="#E8A33D" strokeWidth="1" strokeDasharray="1,7" />
          <line x1="260" y1="60" x2="300" y2="180" stroke="#F2665B" strokeWidth="1" strokeDasharray="1,7" />
          <line x1="120" y1="260" x2="230" y2="290" stroke="#E8A33D" strokeWidth="1" strokeDasharray="1,7" />
          <line x1="80" y1="90" x2="120" y2="260" stroke="#F2665B" strokeWidth="1" strokeDasharray="1,7" />
        </svg>
      </div>

      {/* categories */}
      <div style={{ display: "flex", gap: 10, padding: "18px 32px", flexWrap: "wrap", borderBottom: "1px solid #3D2E4A" }}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={onFindEvents}
            style={{
              fontFamily: "Arial, sans-serif",
              fontSize: 13.5,
              fontWeight: 600,
              color: "#F7EFE3",
              background: "#2A1F35",
              border: "1px solid #3D2E4A",
              borderRadius: 999,
              padding: "7px 16px",
              cursor: "pointer",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* upcoming events — real data */}
      <div style={{ padding: "36px 32px", borderBottom: "1px solid #3D2E4A" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
          <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#F7EFE3", margin: 0 }}>
            Happening soon
          </p>
          <button
            onClick={onFindEvents}
            style={{ background: "none", border: "none", color: "#E8A33D", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
          >
            See all events →
          </button>
        </div>

        {eventsLoading ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>Loading events...</p>
        ) : upcoming.length === 0 ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>
            No events yet — be the first to host one.
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            {upcoming.map((event) => (
              <EventPreviewCard key={event.id} event={event} onClick={onFindEvents} />
            ))}
          </div>
        )}
      </div>

      {/* how it works */}
      <div style={{ padding: "40px 32px" }}>
        <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#F7EFE3", margin: "0 0 20px" }}>
          How Kutana works
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.title} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "rgba(232,163,61,0.15)",
                    border: "1px solid rgba(232,163,61,0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={16} color="#E8A33D" />
                </div>
                {idx < STEPS.length - 1 && <ConnectionLine tone={idx % 2 === 0 ? "gold" : "coral"} />}
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 15, fontWeight: 700, color: "#F7EFE3", margin: 0 }}>
                  {step.title}
                </p>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4", margin: 0, lineHeight: 1.6 }}>
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* popular areas */}
      <div style={{ padding: "8px 32px 36px" }}>
        <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#F7EFE3", margin: "0 0 16px" }}>
          Popular areas in Nairobi
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16 }}>
          {AREAS.map((a) => (
            <button
              key={a.name}
              onClick={onFindEvents}
              style={{
                height: 140,
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: a.gradient,
                display: "flex",
                alignItems: "flex-end",
                padding: 14,
                position: "relative",
              }}
            >
              <span style={{ color: "#F7EFE3", fontWeight: 700, fontSize: 16, fontFamily: "Manrope, sans-serif" }}>{a.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* bottom CTA */}
      <div
        style={{
          margin: "12px 32px 32px",
          background: "#2A1F35",
          border: "1px solid #3D2E4A",
          borderRadius: 14,
          padding: "32px 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#F7EFE3", margin: "0 0 4px" }}>Ready to meet someone new?</p>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13.5, color: "#B8A9C4", margin: 0 }}>
            Browse matched events, or host your own mixer.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onFindEvents}
            style={{
              background: "#E8A33D",
              color: "#1E1526",
              border: "none",
              borderRadius: 999,
              padding: "11px 22px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Find events
          </button>
          <button
            onClick={onSignUp}
            style={{
              background: "transparent",
              color: "#F7EFE3",
              border: "1px solid #3D2E4A",
              borderRadius: 999,
              padding: "11px 22px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Sign up to host
          </button>
        </div>
      </div>

      {/* footer */}
      <div
        style={{
          borderTop: "1px solid #3D2E4A",
          padding: "24px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={15} color={EB_ORANGE} />
          <span style={{ fontFamily: "Fraunces, serif", fontSize: 14, color: "#B8A9C4" }}>Kutana</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Manrope, sans-serif", fontSize: 12, color: "#B8A9C4" }}>
          <ShieldCheck size={13} />
          Contact shared only after a mutual match. Built for The Matchmakers Hackathon.
        </div>
      </div>
    </div>
  );
}