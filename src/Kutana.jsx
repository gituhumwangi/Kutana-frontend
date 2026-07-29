import React, { useState, useMemo, useEffect } from "react";
import { MapPin, Send, Check, Users, Sparkles, Plus, ArrowRight, Mail, Lock, Eye, EyeOff, Search } from "lucide-react";
import { supabase } from "./supabaseClient";

/* ---------------------------------------------------------
   Kutana — "meet" in Swahili
   Token system:
   ink     #1E1526  deep aubergine — dusk / golden-hour base
   surface #2A1F35  panel
   line    #3D2E4A  hairline borders
   gold    #E8A33D  primary accent — sundowner warmth
   coral   #F2665B  secondary accent — connection / match
   cream   #F7EFE3  primary text
   muted   #B8A9C4  secondary text
   Display face: Fraunces (characterful, warm serif)
   Body face:    Manrope
   Signature: a dotted "connection line" between two nodes —
   two strangers meeting — used under match cards & as the
   role-toggle indicator.
--------------------------------------------------------- */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Manrope:wght@400;500;600;700&display=swap');`;

const EVENTS_SEED = [
  {
    id: 1,
    title: "Sundowner Mixer",
    area: "Kilimani",
    when: "Fri, 7:00 PM",
    tags: ["Music", "Singles"],
    ageRange: "25-30",
    capacity: 40,
    rsvps: 18,
    checkins: 7,
    hostType: "Individual",
    description: "Rooftop drinks and easy conversation for singles in Kilimani.",
    isPaid: true,
    price: 500,
  },
  {
    id: 2,
    title: "Hike & Chill",
    area: "Karura",
    when: "Sat, 9:00 AM",
    tags: ["Outdoors"],
    ageRange: "22-30",
    capacity: 20,
    rsvps: 9,
    checkins: 0,
    hostType: "Community group",
    description: "A relaxed morning hike through Karura Forest, singles-friendly.",
    isPaid: false,
    price: 0,
  },
  {
    id: 3,
    title: "Trivia Night",
    area: "Westlands",
    when: "Fri, 8:00 PM",
    tags: ["Music", "Food"],
    ageRange: "25-35",
    capacity: 30,
    rsvps: 12,
    checkins: 0,
    hostType: "Venue",
    description: "Team trivia with a twist — mixed seating to meet new people.",
    isPaid: true,
    price: 300,
  },
];

const HOST_TYPES = ["Individual", "Organization", "Community group", "Venue"];

const INTEREST_TAGS = ["Music", "Outdoors", "Sports", "Food", "Faith"];

function scoreEvent(user, event) {
  let score = 0;
  let reason = "";
  const overlap = event.tags.filter((t) => user.interests.includes(t));
  if (overlap.length) {
    score += overlap.length * 3;
    reason = `You both love ${overlap[0].toLowerCase()}`;
  }
  if (user.area && user.area === event.area) {
    score += 2;
    reason = reason || `You're both in ${event.area}`;
  }
  if (!reason) reason = "New scene, new faces";
  return { score, reason };
}

function ConnectionLine({ tone = "gold" }) {
  const color = tone === "gold" ? "#E8A33D" : "#F2665B";
  return (
    <svg width="100%" height="14" viewBox="0 0 200 14" preserveAspectRatio="none" style={{ display: "block" }}>
      <circle cx="5" cy="7" r="3.5" fill={color} />
      <line x1="10" y1="7" x2="190" y2="7" stroke={color} strokeWidth="1.5" strokeDasharray="1,6" strokeLinecap="round" />
      <circle cx="195" cy="7" r="3.5" fill={color} />
    </svg>
  );
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "Manrope, sans-serif",
        fontSize: 13,
        padding: "6px 14px",
        borderRadius: 999,
        border: active ? "1px solid #E8A33D" : "1px solid #3D2E4A",
        background: active ? "rgba(232,163,61,0.15)" : "transparent",
        color: active ? "#E8A33D" : "#B8A9C4",
        cursor: "pointer",
        transition: "all 150ms ease",
      }}
    >
      {label}
    </button>
  );
}

function Field({ children }) {
  return <div style={{ marginBottom: 12 }}>{children}</div>;
}

const inputStyle = {
  width: "100%",
  fontFamily: "Manrope, sans-serif",
  fontSize: 14,
  color: "#F7EFE3",
  background: "#1E1526",
  border: "1px solid #3D2E4A",
  borderRadius: 8,
  padding: "10px 12px",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle = {
  fontFamily: "Manrope, sans-serif",
  fontSize: 11,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#B8A9C4",
  display: "block",
  marginBottom: 6,
};

function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#F7EFE3",
        color: "#1E1526",
        fontFamily: "Manrope, sans-serif",
        fontSize: 14,
        fontWeight: 600,
        padding: "12px 20px",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        zIndex: 50,
      }}
    >
      <Check size={16} strokeWidth={2.5} />
      {message}
    </div>
  );
}

function UserView({ toast, events, eventsLoading, userId, refreshEvents }) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("Kilimani");
  const [ageRange, setAgeRange] = useState("25-30");
  const [lookingFor, setLookingFor] = useState("serious");
  const [interests, setInterests] = useState(["Outdoors"]);
  const [rsvped, setRsvped] = useState({});
  const [rsvpLoadingId, setRsvpLoadingId] = useState(null);

  const matchProfile = { area, ageRange, lookingFor, interests };

  const ranked = useMemo(() => {
    return events.map((e) => ({ ...e, ...scoreEvent(matchProfile, e) })).sort(
      (a, b) => b.score - a.score
    );
  }, [events, area, interests]);

  // load this user's existing RSVPs so already-booked events show correctly
  useEffect(() => {
    if (!userId) return;
    supabase
      .from("rsvps")
      .select("event_id")
      .eq("user_id", userId)
      .eq("status", "confirmed")
      .then(({ data, error }) => {
        if (error) return console.error(error);
        const map = {};
        (data || []).forEach((r) => (map[r.event_id] = true));
        setRsvped(map);
      });
  }, [userId]);

  const toggleInterest = (tag) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleRsvp = async (event) => {
    if (!userId) {
      toast("Sign up first to RSVP");
      return;
    }
    setRsvpLoadingId(event.id);
    const { error } = await supabase
      .from("rsvps")
      .insert({ user_id: userId, event_id: event.id, status: "confirmed" });
    setRsvpLoadingId(null);

    if (error) {
      console.error(error);
      toast("Couldn't RSVP — try again");
      return;
    }
    setRsvped((prev) => ({ ...prev, [event.id]: true }));
    toast(`You're in for ${event.title}! Check your SMS.`);
    refreshEvents?.();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div
        style={{
          background: "#2A1F35",
          border: "1px solid #3D2E4A",
          borderRadius: 14,
          padding: "20px 22px",
        }}
      >
        <p style={{ ...labelStyle, marginBottom: 14 }}>Find your people</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Name (optional)</label>
            <input
              style={inputStyle}
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field>
            <label style={labelStyle}>Area</label>
            <select style={inputStyle} value={area} onChange={(e) => setArea(e.target.value)}>
              <option>Kilimani</option>
              <option>Karura</option>
              <option>Westlands</option>
            </select>
          </Field>
        </div>
        <Field>
          <label style={labelStyle}>Interests</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {INTEREST_TAGS.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                active={interests.includes(tag)}
                onClick={() => toggleInterest(tag)}
              />
            ))}
          </div>
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Age range</label>
            <select style={inputStyle} value={ageRange} onChange={(e) => setAgeRange(e.target.value)}>
              <option>18-24</option>
              <option>25-30</option>
              <option>31-36</option>
              <option>37+</option>
            </select>
          </Field>
          <Field>
            <label style={labelStyle}>Looking for</label>
            <select style={inputStyle} value={lookingFor} onChange={(e) => setLookingFor(e.target.value)}>
              <option value="casual">Casual dating</option>
              <option value="serious">Something serious</option>
              <option value="friends">Just meeting people</option>
            </select>
          </Field>
        </div>
      </div>

      <div>
        <p style={{ ...labelStyle, marginBottom: 14 }}>Matched for you</p>
        {eventsLoading ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>Loading events...</p>
        ) : ranked.length === 0 ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>No events yet — check back soon.</p>
        ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {ranked.map((event) => (
            <div
              key={event.id}
              style={{
                background: "#2A1F35",
                border: "1px solid #3D2E4A",
                borderRadius: 14,
                padding: 18,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <p
                  style={{
                    fontFamily: "Fraunces, serif",
                    fontSize: 19,
                    color: "#F7EFE3",
                    margin: 0,
                  }}
                >
                  {event.title}
                </p>
                <span
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#1E1526",
                    background: "#E8A33D",
                    padding: "3px 9px",
                    borderRadius: 999,
                  }}
                >
                  {Math.min(96, 60 + event.score * 6)}% match
                </span>
              </div>
              <p
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontSize: 13,
                  color: "#B8A9C4",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <MapPin size={13} /> {event.area} &middot; {event.when}
              </p>
              <span
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontSize: 11,
                  fontWeight: 600,
                  color: event.isPaid ? "#F2665B" : "#B8A9C4",
                  border: `1px solid ${event.isPaid ? "rgba(242,102,91,0.4)" : "#3D2E4A"}`,
                  padding: "3px 9px",
                  borderRadius: 999,
                  alignSelf: "flex-start",
                }}
              >
                {event.isPaid ? `KES ${event.price}` : "Free"}
              </span>
              <ConnectionLine tone="coral" />
              <p
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontSize: 13,
                  color: "#F2665B",
                  margin: 0,
                }}
              >
                {event.reason}
              </p>
              <button
                onClick={() => handleRsvp(event)}
                disabled={rsvped[event.id] || rsvpLoadingId === event.id}
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  marginTop: 6,
                  padding: "9px 0",
                  borderRadius: 8,
                  border: "none",
                  cursor: rsvped[event.id] ? "default" : "pointer",
                  background: rsvped[event.id] ? "#3D2E4A" : "#E8A33D",
                  color: rsvped[event.id] ? "#B8A9C4" : "#1E1526",
                  opacity: rsvpLoadingId === event.id ? 0.7 : 1,
                }}
              >
                {rsvpLoadingId === event.id ? "RSVPing..." : rsvped[event.id] ? "You're going" : "RSVP"}
              </button>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}

function OrganizerView({ toast, events, eventsLoading, userId, refreshEvents }) {
  const [title, setTitle] = useState("");
  const [area, setArea] = useState("");
  const [when, setWhen] = useState("");
  const [capacity, setCapacity] = useState("");
  const [hostType, setHostType] = useState("Individual");
  const [category, setCategory] = useState("Singles");
  const [description, setDescription] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState("");
  const [broadcasts, setBroadcasts] = useState({});
  const [publishing, setPublishing] = useState(false);

  const myEvents = events.filter((e) => e.organizerId === userId);

  const publish = async () => {
    if (!title || !area) return;
    if (!userId) {
      toast("Sign up first to host an event");
      return;
    }
    setPublishing(true);
    const { error } = await supabase.from("events").insert({
      organizer_id: userId,
      title,
      area,
      event_datetime: when ? new Date(when).toISOString() : null,
      capacity: Number(capacity) || 20,
      category,
      tags: [category],
      host_type: hostType,
      description,
      is_paid: isPaid,
      price: isPaid ? Number(price) || 0 : 0,
    });
    setPublishing(false);

    if (error) {
      console.error(error);
      toast("Couldn't publish — try again");
      return;
    }
    setTitle("");
    setArea("");
    setWhen("");
    setCapacity("");
    setHostType("Individual");
    setCategory("Singles");
    setDescription("");
    setIsPaid(false);
    setPrice("");
    toast("Event published");
    refreshEvents?.();
  };

  const sendBroadcast = async (id) => {
    const msg = broadcasts[id];
    if (!msg) return;
    const { error } = await supabase.from("broadcasts").insert({ event_id: id, message: msg });
    if (error) {
      console.error(error);
      toast("Couldn't send broadcast — try again");
      return;
    }
    setBroadcasts((prev) => ({ ...prev, [id]: "" }));
    toast("Broadcast sent to all RSVPs");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div
        style={{
          background: "#2A1F35",
          border: "1px solid #3D2E4A",
          borderRadius: 14,
          padding: "20px 22px",
        }}
      >
        <p style={{ ...labelStyle, marginBottom: 14 }}>Create event</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Event title</label>
            <input style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sundowner Mixer" />
          </Field>
          <Field>
            <label style={labelStyle}>Venue / area</label>
            <input style={inputStyle} value={area} onChange={(e) => setArea(e.target.value)} placeholder="Kilimani" />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Date and time</label>
            <input type="datetime-local" style={inputStyle} value={when} onChange={(e) => setWhen(e.target.value)} />
          </Field>
          <Field>
            <label style={labelStyle}>Capacity</label>
            <input style={inputStyle} value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="40" />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Event category</label>
            <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field>
            <label style={labelStyle}>Who's hosting</label>
            <select style={inputStyle} value={hostType} onChange={(e) => setHostType(e.target.value)}>
              {HOST_TYPES.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field>
          <label style={labelStyle}>Describe your event</label>
          <textarea
            style={{ ...inputStyle, minHeight: 72, resize: "vertical", fontFamily: "Manrope, sans-serif" }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What should attendees expect? Vibe, dress code, what to bring..."
          />
        </Field>
        <Field>
          <label style={labelStyle}>Is this a paid event?</label>
          <div style={{ display: "flex", gap: 8, marginBottom: isPaid ? 10 : 0 }}>
            <Chip label="Free" active={!isPaid} onClick={() => setIsPaid(false)} />
            <Chip label="Paid" active={isPaid} onClick={() => setIsPaid(true)} />
          </div>
          {isPaid && (
            <input
              style={inputStyle}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Ticket price (KES)"
            />
          )}
        </Field>
        <button
          onClick={publish}
          disabled={publishing}
          style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            marginTop: 4,
            padding: "10px 18px",
            borderRadius: 8,
            border: "none",
            cursor: publishing ? "default" : "pointer",
            background: "#E8A33D",
            color: "#1E1526",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            opacity: publishing ? 0.7 : 1,
          }}
        >
          <Plus size={15} /> {publishing ? "Publishing..." : "Publish event"}
        </button>
      </div>

      <div>
        <p style={{ ...labelStyle, marginBottom: 14 }}>Your events</p>
        {eventsLoading ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>Loading events...</p>
        ) : myEvents.length === 0 ? (
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#B8A9C4" }}>
            You haven't published any events yet.
          </p>
        ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {myEvents.map((event) => (
            <div
              key={event.id}
              style={{
                background: "#2A1F35",
                border: "1px solid #3D2E4A",
                borderRadius: 14,
                padding: 18,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: "#F7EFE3", margin: 0 }}>
                    {event.title}
                  </p>
                  <p
                    style={{
                      fontFamily: "Manrope, sans-serif",
                      fontSize: 13,
                      color: "#B8A9C4",
                      margin: "4px 0 0",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <MapPin size={13} /> {event.area} &middot; {event.when}
                  </p>
                </div>
                <span
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#1E1526",
                    background: event.rsvps >= event.capacity ? "#F2665B" : "#E8A33D",
                    padding: "3px 9px",
                    borderRadius: 999,
                    whiteSpace: "nowrap",
                  }}
                >
                  {event.rsvps} / {event.capacity} spots
                </span>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
                {event.tags?.map((t) => (
                  <span
                    key={t}
                    style={{
                      fontFamily: "Manrope, sans-serif",
                      fontSize: 11,
                      color: "#E8A33D",
                      background: "rgba(232,163,61,0.12)",
                      border: "1px solid rgba(232,163,61,0.35)",
                      padding: "3px 9px",
                      borderRadius: 999,
                    }}
                  >
                    {t}
                  </span>
                ))}
                {event.hostType && (
                  <span
                    style={{
                      fontFamily: "Manrope, sans-serif",
                      fontSize: 11,
                      color: "#B8A9C4",
                      border: "1px solid #3D2E4A",
                      padding: "3px 9px",
                      borderRadius: 999,
                    }}
                  >
                    Hosted by {event.hostType.toLowerCase()}
                  </span>
                )}
                <span
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 11,
                    fontWeight: 600,
                    color: event.isPaid ? "#F2665B" : "#B8A9C4",
                    border: `1px solid ${event.isPaid ? "rgba(242,102,91,0.4)" : "#3D2E4A"}`,
                    padding: "3px 9px",
                    borderRadius: 999,
                  }}
                >
                  {event.isPaid ? `KES ${event.price}` : "Free"}
                </span>
              </div>

              {event.description && (
                <p
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 13,
                    color: "#B8A9C4",
                    margin: "0 0 4px",
                    lineHeight: 1.5,
                  }}
                >
                  {event.description}
                </p>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, margin: "14px 0" }}>
                <div style={{ background: "#1E1526", borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
                  <p style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: "#F7EFE3", margin: 0 }}>{event.rsvps}</p>
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 10.5, color: "#B8A9C4", margin: 0 }}>RSVP'd</p>
                </div>
                <div style={{ background: "#1E1526", borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
                  <p style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: "#F7EFE3", margin: 0 }}>{event.checkins}</p>
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 10.5, color: "#B8A9C4", margin: 0 }}>checked in</p>
                </div>
                <div style={{ background: "#1E1526", borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
                  <p style={{ fontFamily: "Fraunces, serif", fontSize: 14, color: "#F7EFE3", margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                    <Users size={13} /> {event.ageRange}
                  </p>
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 10.5, color: "#B8A9C4", margin: 0 }}>age range</p>
                </div>
              </div>

              <ConnectionLine tone="gold" />

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="Broadcast a message to all RSVPs..."
                  value={broadcasts[event.id] || ""}
                  onChange={(e) => setBroadcasts((prev) => ({ ...prev, [event.id]: e.target.value }))}
                />
                <button
                  onClick={() => sendBroadcast(event.id)}
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    padding: "0 16px",
                    borderRadius: 8,
                    border: "1px solid #3D2E4A",
                    cursor: "pointer",
                    background: "transparent",
                    color: "#F7EFE3",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Send size={14} /> Send
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Auth screen — layout modeled after eventbrite.com (tab-style
   Sign in / Sign up switcher, social button, icon-prefixed
   inputs), but recolored to the Kutana dusk palette so it's
   visually consistent with the rest of the app.
--------------------------------------------------------- */

const EB_ORANGE = "#E8A33D";

function SocialButton({ label, children }) {
  return (
    <button
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: 14,
        fontWeight: 600,
        color: "#F7EFE3",
        background: "#2A1F35",
        border: "1px solid #3D2E4A",
        borderRadius: 4,
        padding: "10px 0",
        cursor: "pointer",
      }}
    >
      {children}
      {label}
    </button>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("signup"); // "signup" | "signin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    if (!email || !password) {
      setErrorMsg("Enter both email and password.");
      return;
    }
    setLoading(true);
    setErrorMsg("");

    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    const user = data.user;
    if (!user) {
      // signUp with email confirmation enabled returns no session yet
      setErrorMsg("Check your email to confirm your account, then log in.");
      return;
    }

    // Ensure a matching row exists in profiles (id must match auth.users.id)
    await supabase.from("profiles").upsert({ id: user.id }, { onConflict: "id" });

    onAuth({ id: user.id, email: user.email });
  };

  const ebInput = {
    width: "100%",
    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: 15,
    color: "#F7EFE3",
    background: "#1E1526",
    border: "1px solid #3D2E4A",
    borderRadius: 4,
    padding: "12px 40px 12px 40px",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#1E1526",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial, Helvetica, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ width: 400, maxWidth: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", marginBottom: 28 }}>
          <Sparkles size={20} color={EB_ORANGE} />
          <span style={{ fontFamily: "Fraunces, serif", fontSize: 24, color: "#1E1526" }}>Kutana</span>
        </div>

        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #3D2E4A",
            marginBottom: 24,
          }}
        >
          {[
            { key: "signup", label: "Sign up" },
            { key: "signin", label: "Log in" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setMode(t.key)}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "10px 0",
                fontSize: 15,
                fontWeight: 700,
                color: mode === t.key ? "#1E1526" : "#B8A9C4",
                borderBottom: mode === t.key ? `3px solid ${EB_ORANGE}` : "3px solid transparent",
                marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
          <SocialButton label="Continue with Google">
            <svg width="16" height="16" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.6 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.7-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 6.1 29.6 4 24 4 16.2 4 9.5 8.4 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.4l-6.5-5.3c-2.1 1.5-4.8 2.5-7.5 2.5-5.4 0-9.9-3.4-11.5-8.1l-6.5 5C9.4 39.6 16.1 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.9 2.6-2.6 4.8-4.8 6.3l6.5 5.3C40.5 36.9 44 31 44 24c0-1.4-.1-2.7-.4-3.5z" />
            </svg>
            Continue with Google
          </SocialButton>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
          <div style={{ flex: 1, height: 1, background: "#3D2E4A" }} />
          <span style={{ fontSize: 13, color: "#B8A9C4" }}>or</span>
          <div style={{ flex: 1, height: 1, background: "#3D2E4A" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#B8A9C4", display: "block", marginBottom: 6 }}>
              Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={16} color="#B8A9C4" style={{ position: "absolute", left: 12, top: 14 }} />
              <input
                style={ebInput}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#B8A9C4", display: "block", marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={16} color="#B8A9C4" style={{ position: "absolute", left: 12, top: 14 }} />
              <input
                style={ebInput}
                type={showPw ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                onClick={() => setShowPw((v) => !v)}
                style={{
                  position: "absolute",
                  right: 10,
                  top: 10,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 4,
                }}
              >
                {showPw ? <EyeOff size={16} color="#B8A9C4" /> : <Eye size={16} color="#B8A9C4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p style={{ fontSize: 13, color: "#F2665B", margin: "-4px 0 0" }}>{errorMsg}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              marginTop: 6,
              width: "100%",
              padding: "13px 0",
              borderRadius: 999,
              border: "none",
              cursor: loading ? "default" : "pointer",
              background: EB_ORANGE,
              color: "#1E1526",
              fontSize: 15,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Please wait..." : mode === "signup" ? "Sign up" : "Log in"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </div>

        <p style={{ fontSize: 12.5, color: "#B8A9C4", textAlign: "center", marginTop: 20, lineHeight: 1.5 }}>
          By continuing, you agree to Kutana's Terms of Service and acknowledge our Privacy Policy.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Landing page — structure modeled on eventbrite.com's homepage
   (top nav with search + location, nav icons, account chip;
   overlapping-highlight hero headline; category chip row;
   destination-style grid), recolored to the Kutana dusk palette
   so it's visually consistent with the auth screen and app.
--------------------------------------------------------- */

const AREAS = [
  { name: "Kilimani", gradient: "linear-gradient(135deg,#7A3B57,#3D2E4A)" },
  { name: "Westlands", gradient: "linear-gradient(135deg,#B4552F,#5C2E3D)" },
  { name: "Karura", gradient: "linear-gradient(135deg,#3E5C3A,#2A1F35)" },
  { name: "CBD", gradient: "linear-gradient(135deg,#5A4A8C,#2A1F35)" },
];

const CATEGORIES = ["Singles", "Speed Dating", "Music", "Outdoors", "Food & Drink", "Faith"];

function LandingPage({ authed, userEmail, onFindEvents, onSignUp, onLogIn, onSignOut }) {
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
            background: "#2A1F35",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", flex: 1.4 }}>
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 16px",
              borderLeft: "1px solid #3D2E4A",
            }}
          >
            <MapPin size={15} color="#F7EFE3" />
            <span style={{ fontSize: 14, color: "#F7EFE3" }}>Nairobi</span>
          </div>
          <button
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
                  color: "#1E1526",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {userEmail?.[0]?.toUpperCase() || "K"}
              </div>
              <span style={{ fontSize: 13.5, color: "#1E1526" }}>{userEmail}</span>
              <button
                onClick={onSignOut}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#B8A9C4", fontSize: 13 }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={onLogIn}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#F7EFE3", fontWeight: 600 }}
              >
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
          height: 420,
          background: "linear-gradient(120deg,#1E1526 0%,#3D2231 55%,#5C2E24 100%)",
          display: "flex",
          alignItems: "center",
          padding: "0 56px",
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
          <button
            onClick={onFindEvents}
            style={{
              marginTop: 26,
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
        </div>
        <div
          style={{
            position: "absolute",
            right: -40,
            top: 0,
            bottom: 0,
            width: 420,
            opacity: 0.35,
            background:
              "radial-gradient(circle at 60% 40%, rgba(232,163,61,0.9), transparent 60%), radial-gradient(circle at 30% 70%, rgba(242,102,91,0.8), transparent 55%)",
          }}
        />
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
              color: "#1E1526",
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

      {/* popular areas */}
      <div style={{ padding: "36px 32px" }}>
        <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#1E1526", margin: "0 0 16px" }}>
          Popular areas in Nairobi
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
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
              <span style={{ color: "#F7EFE3", fontWeight: 700, fontSize: 16, fontFamily: "Manrope, sans-serif" }}>
                {a.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* bottom CTA */}
      <div
        style={{
          margin: "12px 32px 48px",
          background: "#1E1526",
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
          <p style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#F7EFE3", margin: "0 0 4px" }}>
            Ready to meet someone new?
          </p>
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
    </div>
  );
}

export default function KutanaApp() {
  const [screen, setScreen] = useState("landing"); // "landing" | "auth" | "app"
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState(null); // { id, email }
  const [role, setRole] = useState("user");
  const [toastMsg, setToastMsg] = useState("");
  const [events, setEvents] = useState(EVENTS_SEED);
  const [eventsLoading, setEventsLoading] = useState(true);

  const toast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const loadEvents = async () => {
    setEventsLoading(true);
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_datetime", { ascending: true });

    if (error) {
      console.error(error);
      toast("Couldn't load events — showing sample data instead");
      setEvents(EVENTS_SEED);
    } else if (data && data.length) {
      // map DB rows onto the shape the UI expects
      setEvents(
        data.map((e) => ({
          id: e.id,
          title: e.title,
          area: e.area,
          when: e.event_datetime
            ? new Date(e.event_datetime).toLocaleString([], {
                weekday: "short",
                hour: "numeric",
                minute: "2-digit",
              })
            : "TBD",
          tags: e.tags || [],
          hostType: e.host_type,
          description: e.description,
          isPaid: e.is_paid,
          price: e.price,
          ageRange: e.age_range_target || "—",
          capacity: e.capacity,
          rsvps: e.rsvp_count ?? 0,
          checkins: e.checkin_count ?? 0,
          organizerId: e.organizer_id,
        }))
      );
    }
    setEventsLoading(false);
  };

  // restore session on load, and keep it in sync if it changes elsewhere
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setAuthed(true);
        setUser({ id: session.user.id, email: session.user.email });
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAuthed(true);
        setUser({ id: session.user.id, email: session.user.email });
      } else {
        setAuthed(false);
        setUser(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    loadEvents();
  }, []);

  if (screen === "landing") {
    return (
      <LandingPage
        authed={authed}
        userEmail={user?.email}
        onFindEvents={() => setScreen("app")}
        onSignUp={() => setScreen("auth")}
        onLogIn={() => setScreen("auth")}
        onSignOut={async () => {
          await supabase.auth.signOut();
          setAuthed(false);
          setUser(null);
        }}
      />
    );
  }

  if (!authed) {
    return (

      <>
        <style>{FONT_IMPORT}</style>
        <AuthScreen
          onAuth={(u) => {
            setAuthed(true);
            setUser(u);
            setScreen("landing");
          }}
        />
      </>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#1E1526",
        padding: "32px 24px 60px",
        fontFamily: "Manrope, sans-serif",
      }}
    >
      <style>{FONT_IMPORT}</style>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <button
            onClick={() => setScreen("landing")}
            style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            <Sparkles size={18} color="#E8A33D" />
            <span style={{ fontFamily: "Fraunces, serif", fontSize: 26, color: "#F7EFE3", letterSpacing: "-0.01em" }}>
              Kutana
            </span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              display: "flex",
              background: "#2A1F35",
              border: "1px solid #3D2E4A",
              borderRadius: 999,
              padding: 3,
            }}
          >
            {["user", "organizer"].map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontSize: 12.5,
                  fontWeight: 600,
                  padding: "7px 16px",
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  background: role === r ? "#E8A33D" : "transparent",
                  color: role === r ? "#1E1526" : "#B8A9C4",
                  transition: "all 150ms ease",
                }}
              >
                {r === "user" ? "I'm attending" : "I'm hosting"}
              </button>
            ))}
          </div>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              setAuthed(false);
              setUser(null);
              setScreen("landing");
            }}
            style={{
              fontFamily: "Manrope, sans-serif",
              fontSize: 12.5,
              fontWeight: 600,
              color: "#B8A9C4",
              background: "none",
              border: "1px solid #3D2E4A",
              borderRadius: 999,
              padding: "7px 14px",
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
          </div>
        </div>
        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13.5, color: "#B8A9C4", margin: "0 0 28px" }}>
          {role === "user"
            ? "Find singles-friendly events matched to you — meet in person, not in the chat."
            : "Post your event, track who's coming, keep everyone in the loop."}
        </p>

        {role === "user" ? (
          <UserView toast={toast} events={events} eventsLoading={eventsLoading} userId={user?.id} refreshEvents={loadEvents} />
        ) : (
          <OrganizerView toast={toast} events={events} eventsLoading={eventsLoading} userId={user?.id} refreshEvents={loadEvents} />
        )}
      </div>
      <Toast message={toastMsg} />
    </div>
  );
}