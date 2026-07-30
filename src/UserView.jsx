import React, { useState, useMemo, useEffect } from "react";
import { MapPin, Check } from "lucide-react";
import { supabase } from "./supabaseClient";
import {
  ConnectionLine,
  Chip,
  Field,
  inputStyle,
  labelStyle,
  scoreEvent,
  INTEREST_TAGS,
} from "./Shared";

export default function UserView({ toast, events, eventsLoading, userId, refreshEvents }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("Kilimani");
  const [ageRange, setAgeRange] = useState("25-30");
  const [lookingFor, setLookingFor] = useState("serious");
  const [interests, setInterests] = useState(["Outdoors"]);
  const [rsvped, setRsvped] = useState({});
  const [rsvpLoadingId, setRsvpLoadingId] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const matchProfile = { area, ageRange, lookingFor, interests };

  const ranked = useMemo(() => {
    return events.map((e) => ({ ...e, ...scoreEvent(matchProfile, e) })).sort(
      (a, b) => b.score - a.score
    );
  }, [events, area, interests]);

  // load this user's saved match preferences from `profiles` on mount —
  // this is what makes the sign-up/matching form align with the backend
  // instead of only living in local state
  useEffect(() => {
    if (!userId) return;
    supabase
      .from("profiles")
      .select("name, phone, area, interests, age_range, looking_for")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (error) {
          console.error(error);
        } else if (data) {
          if (data.name) setName(data.name);
          if (data.phone) setPhone(data.phone);
          if (data.area) setArea(data.area);
          if (data.interests && data.interests.length) setInterests(data.interests);
          if (data.age_range) setAgeRange(data.age_range);
          if (data.looking_for) setLookingFor(data.looking_for);
        }
        setProfileLoaded(true);
      });
  }, [userId]);

  // auto-save (debounced) match preferences back to `profiles` whenever they change
  useEffect(() => {
    if (!userId || !profileLoaded) return;
    setSavingProfile(true);
    const timeout = setTimeout(() => {
      supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            name: name || null,
            phone: phone || null,
            area,
            interests,
            age_range: ageRange,
            looking_for: lookingFor,
            channel: "web",
          },
          { onConflict: "id" }
        )
        .then(({ error }) => {
          setSavingProfile(false);
          if (error) console.error(error);
        });
    }, 700);
    return () => clearTimeout(timeout);
  }, [userId, profileLoaded, name, phone, area, interests, ageRange, lookingFor]);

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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <p style={{ ...labelStyle, marginBottom: 0 }}>Find your people</p>
          {userId && (
            <span
              style={{
                fontFamily: "Manrope, sans-serif",
                fontSize: 11,
                color: "#B8A9C4",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              {savingProfile ? "Saving..." : (<><Check size={12} /> Saved</>)}
            </span>
          )}
        </div>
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
            <label style={labelStyle}>Phone number</label>
            <input
              style={inputStyle}
              placeholder="e.g. 0712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field>
            <label style={labelStyle}>Area</label>
            <select style={inputStyle} value={area} onChange={(e) => setArea(e.target.value)}>
              <option>Kilimani</option>
              <option>Karura</option>
              <option>Westlands</option>
            </select>
          </Field>
          <Field>
            <label style={labelStyle}>Age range</label>
            <select style={inputStyle} value={ageRange} onChange={(e) => setAgeRange(e.target.value)}>
              <option>18-24</option>
              <option>25-30</option>
              <option>31-36</option>
              <option>37+</option>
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
        <Field>
          <label style={labelStyle}>Looking for</label>
          <select style={inputStyle} value={lookingFor} onChange={(e) => setLookingFor(e.target.value)}>
            <option value="casual">Casual dating</option>
            <option value="serious">Something serious</option>
            <option value="friends">Just meeting people</option>
          </select>
        </Field>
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
                  <p style={{ fontFamily: "Fraunces, serif", fontSize: 19, color: "#F7EFE3", margin: 0 }}>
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
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#F2665B", margin: 0 }}>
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