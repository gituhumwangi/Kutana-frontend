import React, { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { supabase } from "./supabaseClient";
import { FONT_IMPORT, EVENTS_SEED, Toast } from "./Shared";
import AuthScreen from "./AuthScreen";
import LandingPage from "./LandingPage";
import UserView from "./UserView";
import OrganizerView from "./OrganizerView";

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
        events={events}
        eventsLoading={eventsLoading}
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
    <div style={{ minHeight: "100vh", background: "#1E1526", padding: "32px 24px 60px", fontFamily: "Manrope, sans-serif" }}>
      <style>{FONT_IMPORT}</style>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <button
            onClick={() => setScreen("landing")}
            style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            <Sparkles size={18} color="#E8A33D" />
            <span style={{ fontFamily: "Fraunces, serif", fontSize: 26, color: "#F7EFE3", letterSpacing: "-0.01em" }}>Kutana</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", background: "#2A1F35", border: "1px solid #3D2E4A", borderRadius: 999, padding: 3 }}>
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