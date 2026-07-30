import { Check } from "lucide-react";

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
--------------------------------------------------------- */

export const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Manrope:wght@400;500;600;700&display=swap');`;

export const EB_ORANGE = "#E8A33D";

export const EVENTS_SEED = [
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

export const HOST_TYPES = ["Individual", "Organization", "Community group", "Venue"];
export const INTEREST_TAGS = ["Music", "Outdoors", "Sports", "Food", "Faith"];
export const CATEGORIES = ["Singles", "Speed Dating", "Music", "Outdoors", "Food & Drink", "Faith"];
export const AREAS = [
  { name: "Kilimani", gradient: "linear-gradient(135deg,#7A3B57,#3D2E4A)" },
  { name: "Westlands", gradient: "linear-gradient(135deg,#B4552F,#5C2E3D)" },
  { name: "Karura", gradient: "linear-gradient(135deg,#3E5C3A,#2A1F35)" },
  { name: "CBD", gradient: "linear-gradient(135deg,#5A4A8C,#2A1F35)" },
];

export function scoreEvent(user, event) {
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

export function ConnectionLine({ tone = "gold" }) {
  const color = tone === "gold" ? "#E8A33D" : "#F2665B";
  return (
    <svg width="100%" height="14" viewBox="0 0 200 14" preserveAspectRatio="none" style={{ display: "block" }}>
      <circle cx="5" cy="7" r="3.5" fill={color} />
      <line x1="10" y1="7" x2="190" y2="7" stroke={color} strokeWidth="1.5" strokeDasharray="1,6" strokeLinecap="round" />
      <circle cx="195" cy="7" r="3.5" fill={color} />
    </svg>
  );
}

export function Chip({ label, active, onClick }) {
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

export function Field({ children }) {
  return <div style={{ marginBottom: 12 }}>{children}</div>;
}

export const inputStyle = {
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

export const labelStyle = {
  fontFamily: "Manrope, sans-serif",
  fontSize: 11,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#B8A9C4",
  display: "block",
  marginBottom: 6,
};

export function Toast({ message }) {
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