import { useState, useEffect } from "react";
import { api } from "../services/api";

// ── Icons ─────────────────────────────────────────────────────────────────────

const IconStudents = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const IconHeart = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);

const IconGrad = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
    <path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
);

const IconCash = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="2" y="6" width="20" height="12" rx="2"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const IconShield = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <polyline points="9 12 11 14 15 10"/>
  </svg>
);

const IconChart = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6"  y1="20" x2="6"  y2="14"/>
    <line x1="2"  y1="20" x2="22" y2="20"/>
  </svg>
);

const IconMail = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="m22 6-10 7L2 6"/>
  </svg>
);

const IconPhone = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const IconPin = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconFB = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const IconTW = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86-3.17 9 9 0 0 1-2.88 1.1 4.52 4.52 0 0 0-1.22 4.57 12.8 12.8 0 0 1-9.29-4.71 4.52 4.52 0 0 0 1.4 6.03 4.49 4.49 0 0 1-2.04-.56v.06a4.52 4.52 0 0 0 3.62 4.43 4.53 4.53 0 0 1-2.04.08 4.52 4.52 0 0 0 4.22 3.14A9.07 9.07 0 0 1 1 18.54 12.77 12.77 0 0 0 7.88 20.5c8.26 0 12.77-6.84 12.77-12.77l-.01-.58A9.15 9.15 0 0 0 23 3z"/>
  </svg>
);

const IconLI = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);

const IconIG = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
);

// ── Design tokens ─────────────────────────────────────────────────────────────

const C = {
  navy:     "#1a2a4a",
  navyDk:   "#0f1e38",
  blue:     "#1e4db7",
  green:    "#16a34a",
  greenLt:  "#dcfce7",
  white:    "#ffffff",
  offWhite: "#f8fafc",
  gray100:  "#e2e8f0",
  gray400:  "#94a3b8",
  gray600:  "#475569",
  gray800:  "#1e293b",
};

// ── Style helpers ─────────────────────────────────────────────────────────────

const btn = (bg, color, border) => ({
  display:      "inline-flex",
  alignItems:   "center",
  gap:          8,
  padding:      "13px 28px",
  borderRadius: 6,
  fontWeight:   700,
  fontSize:     15,
  cursor:       "pointer",
  border:       border || "none",
  background:   bg,
  color:        color,
  transition:   "opacity .18s, transform .18s",
});

const card = {
  background:   C.white,
  borderRadius: 12,
  boxShadow:    "0 2px 16px rgba(0,0,0,.08)",
  padding:      "28px 24px",
};

const statNum = {
  fontSize:   28,
  fontWeight: 800,
  color:      C.navy,
  lineHeight: 1.1,
};

const statLabel = {
  fontSize:   13,
  color:      C.gray600,
  fontWeight: 500,
  marginTop:  2,
};

// ── HEADER ────────────────────────────────────────────────────────────────────

function Header({ onLogin, onRegister }) {

  const navLinks = [
    { label: "Home",         href: "#hero"     },
    { label: "About Us",     href: "#about"    },
    { label: "How It Works", href: "#features" },
    { label: "Students",     href: "#students" },
    { label: "Donors",       href: "#donors"   },
    { label: "Contact Us",   href: "#contact"  },
  ];

  return (
    <header style={{
      position:     "sticky",
      top:          0,
      zIndex:       100,
      background:   C.white,
      borderBottom: `1px solid ${C.gray100}`,
      boxShadow:    "0 1px 6px rgba(0,0,0,.06)",
    }}>
      <div style={{
        maxWidth:   1200,
        margin:     "0 auto",
        padding:    "0 24px",
        height:     68,
        display:    "flex",
        alignItems: "center",
        gap:        40,
      }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{
            width:          42,
            height:         42,
            borderRadius:   10,
            background:     C.blue,
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.white} strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, lineHeight: 1.1 }}>
              Student Support
            </div>
            <div style={{ fontSize: 11, color: C.gray400, fontWeight: 500 }}>
              Empowering Education
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ display: "flex", gap: 28, flex: 1, justifyContent: "center" }}>
          {navLinks.map((link, i) => (
            <a
            
              key={link.label}
              href={link.href}
              style={{
                fontSize:       14,
                fontWeight:     i === 0 ? 700 : 500,
                color:          i === 0 ? C.blue : C.gray800,
                textDecoration: "none",
                transition:     "color .15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.color = C.blue; }}
              onMouseLeave={e => { e.currentTarget.style.color = i === 0 ? C.blue : C.gray800; }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Auth buttons */}
        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          <button
            onClick={() => onLogin()}
            style={{ ...btn("transparent", C.navy, `2px solid ${C.gray100}`), padding: "10px 22px" }}
          >
            Login
          </button>
          <button
            onClick={() => onRegister()}
            style={{ ...btn(C.blue, C.white), padding: "10px 22px" }}
          >
            Register
          </button>
        </div>

      </div>
    </header>
  );
}

// ── HERO ──────────────────────────────────────────────────────────────────────

function Hero({ onLogin, onRegister }) {
  const [live, setLive] = useState({ status: "loading", data: null });

  useEffect(() => {
    let alive = true;
    api.get("/public/stats")
      .then(res => { if (alive) setLive({ status: "ok", data: res.data }); })
      .catch(() => { if (alive) setLive({ status: "error", data: null }); });
    return () => { alive = false; };
  }, []);

  // "…" while loading, "—" if the server can't be reached or there is nothing to show
  const show = (value) => {
    if (live.status === "loading") return "…";
    if (live.status === "error" || value === null || value === undefined) return "—";
    return value;
  };
  const d = live.data || {};

  const stats = [
    { icon: <IconStudents />, value: show(d.students_supported), label: "Students Supported", color: C.blue  },
    { icon: <IconHeart />,    value: show(d.active_donors),      label: "Active Donors",      color: C.green },
    { icon: <IconCash />,     value: show(d.funds_raised === undefined ? undefined : `KES ${Number(d.funds_raised).toLocaleString("en-KE")}`), label: "Funds Raised", color: C.blue },
    { icon: <IconGrad />,     value: show(d.approval_rate === null || d.approval_rate === undefined ? null : `${d.approval_rate}%`), label: "Approval Rate", color: C.green },
  ];

  return (
    <section id="hero" style={{
      background:   C.white,
      borderBottom: `1px solid ${C.gray100}`,
      overflow:     "hidden",
    }}>
      <div style={{
        maxWidth:            1200,
        margin:              "0 auto",
        display:             "grid",
        gridTemplateColumns: "1fr 1fr",
        minHeight:           440,
        alignItems:          "stretch",
      }}>

        {/* Left: copy, CTAs, stats */}
        <div style={{ padding: "60px 40px" }}>

          <h1 style={{
            fontSize:   "clamp(32px, 4vw, 52px)",
            fontWeight: 900,
            lineHeight: 1.1,
            color:      C.navy,
            margin:     "0 0 16px",
          }}>
            Empower a Student.<br />
            <span style={{ color: C.blue }}>Change a Future.</span>
          </h1>

          <p style={{
            fontSize:   16,
            color:      C.gray600,
            lineHeight: 1.7,
            maxWidth:   440,
            margin:     "0 0 32px",
          }}>
            The Student Fee Sponsorship &amp; Donor System connects generous
            donors with deserving students to make education possible.
          </p>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 44 }}>
            <button
              onClick={() => onRegister()}
              style={btn(C.blue, C.white)}
            >
              <IconHeart />
              I Want to Donate
            </button>
            <button
              onClick={() => onRegister()}
              style={btn("transparent", C.green, `2px solid ${C.green}`)}
            >
              <IconStudents />
              I Need Sponsorship
            </button>
          </div>

          <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
            {stats.map(stat => (
              <div key={stat.label} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ color: stat.color, marginTop: 2 }}>{stat.icon}</div>
                <div>
                  <div style={statNum}>{stat.value}</div>
                  <div style={statLabel}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right: hero image */}
        <div style={{ minHeight: 440, position: "relative", overflow: "hidden" }}>
          <img
            src="/images/graduation.jpg"
            alt="Graduating students celebrating"
            decoding="async"
            style={{
              width:          "100%",
              height:         "100%",
              objectFit:      "cover",
              objectPosition: "center top",
              display:        "block",
            }}
          />
          <div style={{
            position:      "absolute",
            inset:         0,
            background:    "rgba(10, 30, 60, 0.15)",
            pointerEvents: "none",
          }} />
        </div>

      </div>
    </section>
  );
}

// ── ABOUT ─────────────────────────────────────────────────────────────────────

function About() {
  const values = [
    {
      icon:  <IconShield />,
      title: "Our Mission",
      desc:  "To bridge the gap between financially needy students and generous donors, making higher education accessible to every deserving Kenyan student.",
    },
    {
      icon:  <IconHeart />,
      title: "Our Story",
      desc:  "Built to tackle the rising cost of university education, we created a transparent platform where sponsorship decisions are driven by genuine need and verified impact.",
    },
    {
      icon:  <IconChart />,
      title: "Our Impact",
      desc:  "We match approved students with donors, route fees directly to institutions and track every shilling through to graduation.",
    },
  ];

  return (
    <section id="about" style={{ background: C.white, padding: "64px 24px", borderBottom: `1px solid ${C.gray100}` }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 30, fontWeight: 800, color: C.navy, margin: 0 }}>
            About Student Support
          </h2>
          <div style={{ width: 56, height: 3, background: C.blue, margin: "14px auto 0", borderRadius: 2 }} />
          <p style={{ fontSize: 15, color: C.gray600, maxWidth: 640, margin: "18px auto 0", lineHeight: 1.7 }}>
            We're a Kenyan-built platform connecting students who need financial support
            for their education with donors who want to make a real, trackable difference.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
          {values.map(v => (
            <div key={v.title} style={{ ...card, textAlign: "center" }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14, background: "#eff6ff",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: C.blue, margin: "0 auto 16px",
              }}>
                {v.icon}
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, color: C.navy, marginBottom: 8 }}>
                {v.title}
              </div>
              <div style={{ fontSize: 14, color: C.gray600, lineHeight: 1.65 }}>
                {v.desc}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ── FEATURES ──────────────────────────────────────────────────────────────────

function Features() {
  const features = [
    {
      icon:  <IconStudents />,
      title: "For Students",
      desc:  "Apply for sponsorship, track your application and receive support for your education.",
      color: C.blue,
      bg:    "#eff6ff",
    },
    {
      icon:  <IconHeart />,
      title: "For Donors",
      desc:  "Find students to support, contribute securely and see the impact of your generosity.",
      color: C.green,
      bg:    C.greenLt,
    },
    {
      icon:  <IconShield />,
      title: "Transparent",
      desc:  "We ensure transparency and accountability in every sponsorship transaction.",
      color: C.blue,
      bg:    "#eff6ff",
    },
    {
      icon:  <IconChart />,
      title: "Track Impact",
      desc:  "Monitor student progress and see how your support is changing lives.",
      color: C.green,
      bg:    C.greenLt,
    },
  ];

  return (
    <section id="features" style={{ background: C.offWhite, padding: "64px 24px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 30, fontWeight: 800, color: C.navy, margin: 0 }}>
            How Our System Makes a Difference
          </h2>
          <div style={{
            width:        56,
            height:       3,
            background:   C.blue,
            margin:       "14px auto 0",
            borderRadius: 2,
          }} />
        </div>

        <div style={{
          display:             "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap:                 24,
        }}>
          {features.map(f => (
            <div key={f.title} style={{
              ...card,
              display:       "flex",
              flexDirection: "column",
              alignItems:    "flex-start",
              gap:           14,
            }}>
              <div style={{
                width:          64,
                height:         64,
                borderRadius:   16,
                background:     f.bg,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                color:          f.color,
              }}>
                {f.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: C.navy, marginBottom: 6 }}>
                  {f.title}
                </div>
                <div style={{ fontSize: 14, color: C.gray600, lineHeight: 1.65 }}>
                  {f.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ── STUDENTS ──────────────────────────────────────────────────────────────────

function Students({ onRegister }) {
  const steps = [
    { num: "1", title: "Create an account",    desc: "Register with your details and verify you're enrolled at a recognized Kenyan institution." },
    { num: "2", title: "Submit your application", desc: "Fill in your fee balance, academic records, and a short statement of need." },
    { num: "3", title: "Get matched",           desc: "Our matching algorithm pairs you with a donor whose interests align with your profile." },
    { num: "4", title: "Receive support",       desc: "Once approved, funds are disbursed directly to your institution and tracked on your dashboard." },
  ];

  return (
    <section id="students" style={{ background: C.offWhite, padding: "64px 24px" }}>
      <div style={{
        maxWidth:            1200,
        margin:              "0 auto",
        display:             "grid",
        gridTemplateColumns: "1fr 1fr",
        gap:                 48,
        alignItems:          "center",
      }}>

        <div>
          <div style={{
            display:      "inline-flex",
            alignItems:   "center",
            gap:          8,
            padding:      "6px 14px",
            borderRadius: 20,
            background:   "#eff6ff",
            color:        C.blue,
            fontSize:     12,
            fontWeight:   700,
            marginBottom: 16,
          }}>
            <IconStudents />
            For Students
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 800, color: C.navy, margin: "0 0 16px", lineHeight: 1.2 }}>
            Get the support you need to finish your degree
          </h2>
          <p style={{ fontSize: 15, color: C.gray600, lineHeight: 1.7, margin: "0 0 28px" }}>
            If unpaid fees are standing between you and your education, we can help. Apply once,
            and let our matching system find donors ready to support students like you.
          </p>
          <button onClick={() => onRegister()} style={btn(C.blue, C.white)}>
            <IconStudents />
            Apply for Sponsorship
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {steps.map(s => (
            <div key={s.num} style={{ ...card, display: "flex", gap: 16, alignItems: "flex-start", padding: "20px" }}>
              <div style={{
                width:          36,
                height:         36,
                borderRadius:   "50%",
                background:     C.blue,
                color:          C.white,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontWeight:     800,
                fontSize:       15,
                flexShrink:     0,
              }}>
                {s.num}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 4 }}>
                  {s.title}
                </div>
                <div style={{ fontSize: 13.5, color: C.gray600, lineHeight: 1.6 }}>
                  {s.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ── DONORS ────────────────────────────────────────────────────────────────────

function Donors({ onRegister }) {
  const ways = [
    { icon: <IconHeart />,  title: "Sponsor a student", desc: "Choose a student profile and fund part or all of their tuition for a term or full year." },
    { icon: <IconChart />,  title: "Track your impact", desc: "See exactly how your donation is used, with disbursement records and academic updates." },
    { icon: <IconShield />, title: "Give with confidence", desc: "Every application is verified before it's listed, so your support reaches genuine need." },
  ];

  return (
    <section id="donors" style={{
      background:   C.white,
      padding:      "64px 24px",
      borderTop:    `1px solid ${C.gray100}`,
      borderBottom: `1px solid ${C.gray100}`,
    }}>
      <div style={{
        maxWidth:            1200,
        margin:              "0 auto",
        display:             "grid",
        gridTemplateColumns: "1fr 1fr",
        gap:                 48,
        alignItems:          "center",
      }}>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, order: 2 }}>
          {ways.map(w => (
            <div key={w.title} style={{ ...card, display: "flex", gap: 16, alignItems: "flex-start", padding: "20px" }}>
              <div style={{
                width:          44,
                height:         44,
                borderRadius:   12,
                background:     C.greenLt,
                color:          C.green,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                flexShrink:     0,
              }}>
                {w.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 4 }}>
                  {w.title}
                </div>
                <div style={{ fontSize: 13.5, color: C.gray600, lineHeight: 1.6 }}>
                  {w.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ order: 1 }}>
          <div style={{
            display:      "inline-flex",
            alignItems:   "center",
            gap:          8,
            padding:      "6px 14px",
            borderRadius: 20,
            background:   C.greenLt,
            color:        C.green,
            fontSize:     12,
            fontWeight:   700,
            marginBottom: 16,
          }}>
            <IconHeart />
            For Donors
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 800, color: C.navy, margin: "0 0 16px", lineHeight: 1.2 }}>
            Your generosity can change a student's future
          </h2>
          <p style={{ fontSize: 15, color: C.gray600, lineHeight: 1.7, margin: "0 0 28px" }}>
            Browse verified student applications, choose who to support, and watch your
            contribution turn into real academic progress.
          </p>
          <button onClick={() => onRegister()} style={btn(C.green, C.white)}>
            <IconHeart />
            Become a Donor
          </button>
        </div>

      </div>
    </section>
  );
}

// ── CONTACT ───────────────────────────────────────────────────────────────────

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");
    try {
      await api.post("/public/contact", form);
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  }

  const contactInfo = [
    { icon: <IconMail />,  label: "Email",    value: "support@sfsd.co.ke" },
    { icon: <IconPhone />, label: "Phone",    value: "+254 700 000 000" },
    { icon: <IconPin />,   label: "Location", value: "Nairobi, Kenya" },
  ];

  return (
    <section id="contact" style={{ background: C.offWhite, padding: "64px 24px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 30, fontWeight: 800, color: C.navy, margin: 0 }}>
            Get in Touch
          </h2>
          <div style={{ width: 56, height: 3, background: C.blue, margin: "14px auto 0", borderRadius: 2 }} />
          <p style={{ fontSize: 15, color: C.gray600, maxWidth: 560, margin: "18px auto 0", lineHeight: 1.7 }}>
            Questions about applying, donating, or how the platform works? Reach out — we're happy to help.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 32 }}>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {contactInfo.map(c => (
              <div key={c.label} style={{ ...card, display: "flex", alignItems: "center", gap: 14, padding: "18px 20px" }}>
                <div style={{
                  width:          44,
                  height:         44,
                  borderRadius:   12,
                  background:     "#eff6ff",
                  color:          C.blue,
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  flexShrink:     0,
                }}>
                  {c.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: C.gray400, fontWeight: 600, textTransform: "uppercase" }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: 14.5, color: C.navy, fontWeight: 600 }}>
                    {c.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ ...card, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                required
                style={{
                  padding:      "11px 14px",
                  borderRadius: 8,
                  border:       `1px solid ${C.gray100}`,
                  fontSize:     14,
                  outline:      "none",
                  fontFamily:   "inherit",
                }}
              />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Your email"
                required
                style={{
                  padding:      "11px 14px",
                  borderRadius: 8,
                  border:       `1px solid ${C.gray100}`,
                  fontSize:     14,
                  outline:      "none",
                  fontFamily:   "inherit",
                }}
              />
            </div>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="How can we help?"
              required
              rows={5}
              style={{
                padding:      "11px 14px",
                borderRadius: 8,
                border:       `1px solid ${C.gray100}`,
                fontSize:     14,
                outline:      "none",
                fontFamily:   "inherit",
                resize:       "vertical",
              }}
            />
             <button
              type="submit"
              disabled={status === "sending"}
              style={{ ...btn(C.blue, C.white), justifyContent: "center", opacity: status === "sending" ? 0.7 : 1 }}
            >
              {status === "sending" ? "Sending…" : "Send Message"}
            </button>
            {status === "error" && (
              <div style={{ fontSize: 13, color: "#dc2626", fontWeight: 600 }}>{errorMsg}</div>
            )}
            {status === "sent" && (
              <div style={{ fontSize: 13, color: C.green, fontWeight: 600 }}>
                Thanks — we'll get back to you soon.
              </div>
            )}
          </form>

        </div>
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────────────────────

function Footer() {
  const [email, setEmail] = useState("");

  const socialIcons = [IconFB, IconTW, IconLI, IconIG];

  const linkStyle = {
    display:        "block",
    fontSize:       13,
    color:          "rgba(255,255,255,.65)",
    textDecoration: "none",
    marginBottom:   8,
    transition:     "color .15s",
  };

  const colTitleStyle = {
    fontWeight:    700,
    fontSize:      14,
    color:         C.white,
    marginBottom:  14,
  };

  return (
    <footer style={{ background: C.navyDk, padding: "52px 24px 0" }}>
      <div style={{
        maxWidth:            1200,
        margin:              "0 auto",
        display:             "grid",
        gridTemplateColumns: "1.8fr 1fr 1.2fr 1.2fr 1.4fr",
        gap:                 40,
        paddingBottom:       40,
      }}>

        {/* Column 1: Brand */}
        <div>
          <div style={{ fontWeight: 800, fontSize: 17, color: C.white, marginBottom: 8 }}>
            Student Support
          </div>
          <p style={{
            fontSize:   13,
            color:      "rgba(255,255,255,.6)",
            lineHeight: 1.7,
            margin:     "0 0 20px",
            maxWidth:   200,
          }}>
            Building a better future through education and partnership.
          </p>
<div style={{ display: "flex", gap: 10 }}>
  {socialIcons.map((Icon, i) => (
    <a
    
      key={i}
      href="#"
      style={{
        width:          34,
        height:         34,
        borderRadius:   "50%",
        background:     "rgba(255,255,255,.1)",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        color:          "rgba(255,255,255,.7)",
        textDecoration: "none",
        transition:     "background .15s",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = C.blue; }}
      onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.1)"; }}
    >
      <Icon />
    </a>
  ))}
</div> 
</div> 
   
        {/* Column 2: Quick Links */}
        <div>
          <div style={colTitleStyle}>Quick Links</div>
          <a href="#hero" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Home</a>
          <a href="#about" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>About Us</a>
          <a href="#features" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>How It Works</a>
          <a href="#contact" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Contact Us</a>
        </div>

        {/* Column 3: For Students */}
        <div>
          <div style={colTitleStyle}>For Students</div>
          <a href="#students" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Apply for Sponsorship</a>
          <a href="#students" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Check Application Status</a>
          <a href="#contact" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>FAQs</a>
        </div>

        {/* Column 4: For Donors */}
        <div>
          <div style={colTitleStyle}>For Donors</div>
          <a href="#donors" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Become a Donor</a>
          <a href="#donors" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>View Students</a>
          <a href="#donors" style={linkStyle} onMouseEnter={e => { e.currentTarget.style.color = C.white; }} onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,.65)"; }}>Donation Impact</a>
        </div>

        {/* Column 5: Newsletter */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.white, marginBottom: 8 }}>
            Newsletter
          </div>
          <p style={{
            fontSize:   13,
            color:      "rgba(255,255,255,.6)",
            margin:     "0 0 14px",
            lineHeight: 1.6,
          }}>
            Subscribe to get updates on new opportunities.
          </p>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={{
              width:        "100%",
              padding:      "10px 14px",
              borderRadius: 6,
              border:       "1px solid rgba(255,255,255,.2)",
              background:   "rgba(255,255,255,.08)",
              color:        C.white,
              fontSize:     13,
              marginBottom: 10,
              outline:      "none",
              boxSizing:    "border-box",
            }}
          />
          <button
            style={{
              ...btn(C.blue, C.white),
              width:          "100%",
              justifyContent: "center",
              padding:        "10px 0",
            }}
          >
            Subscribe
          </button>
        </div>

      </div>

      {/* Bottom bar */}
      <div style={{
        borderTop:      "1px solid rgba(255,255,255,.1)",
        padding:        "16px 0",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        maxWidth:       1200,
        margin:         "0 auto",
      }}>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,.45)" }}>
          © 2026 Student Support System. All Rights Reserved.
        </span>
        <div style={{ display: "flex", gap: 20 }}>
          <a href="#" style={{ fontSize: 12, color: "rgba(255,255,255,.45)", textDecoration: "none" }}>
            Privacy Policy
          </a>
          <a href="#" style={{ fontSize: 12, color: "rgba(255,255,255,.45)", textDecoration: "none" }}>
            Terms of Service
          </a>
        </div>
      </div>

    </footer>
  );
}

// ── PAGE ROOT ─────────────────────────────────────────────────────────────────
export default function LandingPage({ onLogin, onRegister }) {
  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif", margin: 0 }}>
      <Header onLogin={onLogin} onRegister={onRegister} />
      <Hero onLogin={onLogin} onRegister={onRegister} />
      <About />
      <Features />
      <Students onRegister={onRegister} />
      <Donors onRegister={onRegister} />
      <Contact />
      <Footer />
    </div>
  );
}
