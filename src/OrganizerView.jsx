import React, { useState } from "react";
import { MapPin, Send, Users, Plus } from "lucide-react";
import { supabase } from "./supabaseClient";
import {
  ConnectionLine,
  Chip,
  Field,
  inputStyle,
  labelStyle,
  HOST_TYPES,
  CATEGORIES,
} from "./Shared";

export default function OrganizerView({ toast, events, eventsLoading, userId, refreshEvents }) {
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