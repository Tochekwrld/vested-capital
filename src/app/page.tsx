"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const TICKER_ITEMS = [
  "BTC/USD +2.4%", "ETH/USD +1.8%", "AAPL +0.9%", "TSLA +3.2%",
  "NVDA +4.1%", "S&P500 +0.7%", "GOLD +0.5%", "OIL -0.3%",
  "AMZN +1.6%", "MSFT +1.1%", "META +2.7%", "GOOGL +0.8%",
];

const LOGO = (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 40, height: 40 }}>
    <defs>
      <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00d4aa" /><stop offset="100%" stopColor="#0094ff" />
      </linearGradient>
      <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0094ff" /><stop offset="100%" stopColor="#00ff88" />
      </linearGradient>
    </defs>
    <path d="M10 52 Q18 20 44 10" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.4" />
    <path d="M10 44 Q20 18 46 14" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
    <path d="M10 36 Q22 16 48 18" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
    <path d="M10 28 Q24 14 50 22" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.9" />
    <path d="M10 20 Q26 12 52 26" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" />
    <circle cx="10" cy="36" r="4" fill="url(#lg1)" />
  </svg>
);

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", overflowX: "hidden" }}>
      {/* Navbar */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(2,13,15,0.95)", backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--border-color)",
        padding: "0 24px", display: "flex", alignItems: "center",
        justifyContent: "space-between", height: 68,
      }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          {LOGO}
          <span style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, color: "#00d4aa", letterSpacing: 1 }}>
            VESTED CAPITAL
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }} className="desktop-nav">
          {["How It Works", "Plans", "Why Us"].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 14, fontWeight: 500, transition: "color 0.2s" }}
              onMouseOver={(e) => (e.currentTarget.style.color = "#00d4aa")}
              onMouseOut={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >{item}</a>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }} className="desktop-nav">
          <Link href="/login">
            <button className="btn-secondary" style={{ padding: "9px 20px", fontSize: 14 }}>Login</button>
          </Link>
          <Link href="/signup">
            <button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }}>Register</button>
          </Link>
        </div>

        <button onClick={() => setMenuOpen(!menuOpen)} className="mobile-ham"
          style={{ background: "none", border: "none", color: "#00d4aa", fontSize: 24, cursor: "pointer" }}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: "fixed", top: 68, left: 0, right: 0, zIndex: 99,
          background: "var(--ocean-dark)", borderBottom: "1px solid var(--border-color)",
          padding: 24, display: "flex", flexDirection: "column", gap: 16,
        }}>
          {["How It Works", "Plans", "Why Us"].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              onClick={() => setMenuOpen(false)}
              style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 16 }}>
              {item}
            </a>
          ))}
          <Link href="/login" onClick={() => setMenuOpen(false)}>
            <button className="btn-secondary" style={{ width: "100%" }}>Login</button>
          </Link>
          <Link href="/signup" onClick={() => setMenuOpen(false)}>
            <button className="btn-primary" style={{ width: "100%" }}>Register</button>
          </Link>
        </div>
      )}

      {/* Ticker tape */}
      <div className="ticker-wrap">
        <div className="ticker-content">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} style={{ color: item.includes("-") ? "#ff4757" : "#00ff88", fontSize: 13, fontWeight: 600 }}>
              📈 {item}
            </span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section style={{
        padding: "80px 24px 60px", textAlign: "center", maxWidth: 900, margin: "0 auto",
        position: "relative",
      }}>
        <div style={{
          position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, rgba(0,212,170,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px",
          background: "rgba(0,212,170,0.1)", border: "1px solid rgba(0,212,170,0.25)",
          borderRadius: 100, marginBottom: 24, fontSize: 13, color: "#00d4aa", fontWeight: 500,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff88", display: "inline-block" }} />
          AI-Powered Investment Platform · Nigeria & Beyond
        </div>

        <h1 style={{ fontFamily: "Syne", fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}>
          Where AI Meets{" "}
          <span className="gradient-text">Ownership.</span>
        </h1>

        <p style={{ color: "var(--text-secondary)", fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.7, maxWidth: 720, margin: "0 auto 40px" }}>
          Vested Capital Investments is an AI-driven wealth platform connecting everyday investors to institutional-grade global market trading. Our proprietary AI executes real-time decisions across global equity markets — removing emotional bias, maximizing precision, and growing your capital daily.
        </p>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 }}>
          <Link href="/signup">
            <button className="btn-primary" style={{ padding: "14px 32px", fontSize: 16 }}>
              Start Investing Today →
            </button>
          </Link>
          <a href="#plans">
            <button className="btn-secondary" style={{ padding: "14px 32px", fontSize: 16 }}>View Plans</button>
          </a>
        </div>

        {/* Trust badges */}
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          {["✓ ₦3,000 Bonus on Every Deposit", "✓ Daily AI Returns", "✓ Referral Rewards", "✓ Secure & Verified"].map((b) => (
            <span key={b} style={{
              fontSize: 13, color: "#00d4aa", fontWeight: 600,
              background: "rgba(0,212,170,0.08)", padding: "6px 14px",
              borderRadius: 100, border: "1px solid rgba(0,212,170,0.2)",
            }}>{b}</span>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <div style={{
        background: "var(--ocean-dark)", borderTop: "1px solid var(--border-color)", borderBottom: "1px solid var(--border-color)",
        padding: "24px",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: 24, textAlign: "center" }}>
          {[
            { label: "Minimum Entry", value: "₦2,000" },
            { label: "Bonus Per Deposit", value: "₦3,000" },
            { label: "Max Daily Earnings", value: "₦2,000/day" },
            { label: "Plans Available", value: "10 Plans Across 4 Tiers" },
          ].map((s) => (
            <div key={s.label}>
              <div className="gradient-text" style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 24 }}>{s.value}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* What We Offer */}
      <section style={{ padding: "72px 24px", maxWidth: 1000, margin: "0 auto" }}>
        <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, textAlign: "center", marginBottom: 16 }}>
          What We <span className="gradient-text">Offer</span>
        </h2>
        <p style={{ color: "var(--text-muted)", textAlign: "center", marginBottom: 48, fontSize: 15 }}>Everything you need to grow your wealth with confidence</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 24 }}>
          {[
            { icon: "🎁", title: "₦3,000 Bonus On Every Deposit", desc: "Every plan you purchase comes with an automatic ₦3,000 bonus added to your investment — giving your AI more capital to trade with from day one." },
            { icon: "🤖", title: "AI-Driven Daily Returns", desc: "Our proprietary AI trades global equity markets on your behalf 24/7 — generating consistent daily returns ranging from ₦200 to ₦2,000 depending on your plan." },
            { icon: "👥", title: "Referral Rewards Up To ₦600", desc: "Invite friends and earn between ₦150 to ₦600 per verified referral — meaning every person you bring in puts real money directly into your referral balance." },
          ].map((c) => (
            <div key={c.title} className="vc-card vc-card-glow" style={{ padding: 28 }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{c.icon}</div>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, marginBottom: 12, color: "#00d4aa" }}>{c.title}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7 }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: "72px 24px", background: "var(--ocean-dark)", borderTop: "1px solid var(--border-color)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, textAlign: "center", marginBottom: 16 }}>
            How It <span className="gradient-text">Works</span>
          </h2>
          <p style={{ color: "var(--text-muted)", textAlign: "center", marginBottom: 48, fontSize: 15 }}>Three simple steps to growing your wealth</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 32 }}>
            {[
              { num: "01", title: "Register & Get Your Bonus", desc: "Create your account through a referral or master link. Your ₦3,000 bonus is automatically added to your account the moment you sign up." },
              { num: "02", title: "Fund Your Plan", desc: "Choose a plan that fits your budget — from ₦2,000 to ₦37,000. Transfer to our secure account, upload your receipt and wait for verification within 24 hours." },
              { num: "03", title: "Earn Daily & Withdraw", desc: "Once your plan activates, our AI begins trading immediately. Watch your balance grow daily and withdraw once you hit your plan's minimum withdrawal threshold." },
            ].map((s) => (
              <div key={s.num} style={{ textAlign: "center" }}>
                <div style={{
                  width: 60, height: 60, borderRadius: "50%",
                  background: "linear-gradient(135deg,#00d4aa,#0094ff)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 20px", fontFamily: "Syne", fontWeight: 800, fontSize: 20, color: "#020d0f"
                }}>{s.num}</div>
                <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, marginBottom: 12 }}>{s.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans Preview */}
      <section id="plans" style={{ padding: "72px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, textAlign: "center", marginBottom: 16 }}>
          Investment <span className="gradient-text">Plans</span>
        </h2>
        <p style={{ color: "var(--text-muted)", textAlign: "center", marginBottom: 48, fontSize: 15 }}>Choose the plan that fits your investment goals</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 20 }}>
          {[
            { name: "Regular Capital", range: "₦2,000 — ₦10,000", daily: "₦450/day", plans: "3 plans available", minW: "₦12,000", ref: "₦150", color: "#00d4aa", popular: false },
            { name: "VIP Capital", range: "₦12,000 — ₦20,000", daily: "₦900/day", plans: "3 plans available", minW: "₦20,000", ref: "₦250", color: "#0094ff", popular: true },
            { name: "Shareholder Capital", range: "₦23,000 — ₦30,000", daily: "₦1,700/day", plans: "3 plans available", minW: "₦35,000", ref: "₦400", color: "#9b59b6", popular: false },
            { name: "CEO Capital", range: "₦37,000", daily: "₦2,000/day", plans: "Premium single plan", minW: "₦50,000", ref: "₦600", color: "#f39c12", popular: false },
          ].map((p) => (
            <div key={p.name} className="vc-card" style={{
              padding: 24, position: "relative",
              border: p.popular ? `1px solid ${p.color}` : "1px solid var(--border-color)",
              boxShadow: p.popular ? `0 0 30px ${p.color}22` : "none",
            }}>
              {p.popular && (
                <div style={{
                  position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                  background: p.color, color: "#020d0f", fontSize: 11, fontWeight: 700,
                  padding: "3px 14px", borderRadius: 100,
                }}>MOST POPULAR</div>
              )}
              <div style={{ color: p.color, fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{p.name}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 16 }}>{p.range}</div>
              <div style={{ fontSize: 28, fontFamily: "Syne", fontWeight: 800, marginBottom: 20 }}>
                Up to <span style={{ color: p.color }}>{p.daily}</span>
              </div>
              {[
                `✓ ${p.plans}`,
                "✓ ₦3,000 bonus included",
                `✓ Min withdrawal: ${p.minW}`,
                `✓ ${p.ref} referral bonus`,
              ].map((f) => (
                <div key={f} style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 8 }}>{f}</div>
              ))}
              <Link href="/signup" style={{ textDecoration: "none", display: "block", marginTop: 20 }}>
                <button className="btn-primary" style={{ width: "100%", background: `linear-gradient(135deg,${p.color},${p.color}aa)` }}>
                  Get Started
                </button>
              </Link>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/plans" style={{ color: "#00d4aa", textDecoration: "none", fontSize: 15, fontWeight: 600 }}>
            View All Plans & Details →
          </Link>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" style={{ padding: "72px 24px", background: "var(--ocean-dark)", borderTop: "1px solid var(--border-color)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, textAlign: "center", marginBottom: 16 }}>
            Why Choose <span className="gradient-text">Us</span>
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px,1fr))", gap: 24, marginTop: 48 }}>
            {[
              { icon: "🧠", title: "Proprietary AI Trading Engine", desc: "Our AI monitors and executes trades across global equity markets in real time — no human emotion, no guesswork, just precision-driven returns." },
              { icon: "✅", title: "Manual Verified Withdrawals", desc: "Every withdrawal is personally reviewed and approved within 24-48 hours — ensuring your funds are always handled with care and accountability." },
              { icon: "📊", title: "Transparent Daily Earnings", desc: "Watch your balance grow every single day with a live trading simulator showing exactly how your capital is performing in the market." },
              { icon: "🇳🇬", title: "Built for Nigerians", desc: "Naira-denominated plans, Nigerian bank transfers, and a platform designed specifically for the Nigerian investor — with global market access." },
            ].map((f) => (
              <div key={f.title} className="vc-card" style={{ padding: 24, display: "flex", gap: 16 }}>
                <div style={{ fontSize: 32, flexShrink: 0 }}>{f.icon}</div>
                <div>
                  <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 8, color: "#00d4aa" }}>{f.title}</h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "72px 24px", maxWidth: 1000, margin: "0 auto" }}>
        <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, textAlign: "center", marginBottom: 48 }}>
          What Investors <span className="gradient-text">Say</span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 24 }}>
          {[
            { name: "Adebayo O.", plan: "Regular Capital Investor", text: "I started with the Regular Capital plan and within weeks I had hit my minimum withdrawal. The platform is clean, professional and the daily earnings are consistent.", stars: 5 },
            { name: "Chisom K.", plan: "VIP Capital Investor", text: "The referral system is the best part. I invited 5 friends, they all purchased plans and I earned referral bonuses on all of them. Passive income on top of passive income.", stars: 5 },
            { name: "Emeka M.", plan: "CEO Capital Investor", text: "I was skeptical at first but the verification process and the way withdrawals are handled gave me confidence. My CEO plan has been running smoothly.", stars: 5 },
          ].map((r) => (
            <div key={r.name} className="vc-card" style={{ padding: 24 }}>
              <div style={{ color: "#f39c12", fontSize: 18, marginBottom: 12 }}>{"★".repeat(r.stars)}</div>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7, marginBottom: 16, fontStyle: "italic" }}>"{r.text}"</p>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>— {r.name}</div>
                <div style={{ color: "#00d4aa", fontSize: 12 }}>· {r.plan}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: "80px 24px", textAlign: "center",
        background: "linear-gradient(135deg, rgba(0,212,170,0.05), rgba(0,148,255,0.05))",
        borderTop: "1px solid var(--border-color)",
      }}>
        <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, marginBottom: 16 }}>
          Ready to Let Your Capital{" "}
          <span className="gradient-text">Work For You?</span>
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 16, marginBottom: 32, maxWidth: 560, margin: "0 auto 32px" }}>
          Join thousands of smart investors already growing their wealth daily with Vested Capital Investments. Start with as little as ₦2,000.
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 24 }}>
          <input
            type="checkbox"
            id="agree"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ width: 18, height: 18, accentColor: "#00d4aa", cursor: "pointer" }}
          />
          <label htmlFor="agree" style={{ color: "var(--text-secondary)", fontSize: 14, cursor: "pointer" }}>
            I have read and agree to the{" "}
            <span style={{ color: "#00d4aa", fontWeight: 600 }}>Terms & Conditions</span>
            {" "}of Vested Capital Investments
          </label>
        </div>

        <Link href={agreed ? "/signup" : "#"}>
          <button
            className="btn-primary"
            disabled={!agreed}
            style={{ padding: "16px 40px", fontSize: 17, opacity: agreed ? 1 : 0.5 }}
          >
            Create Your Account →
          </button>
        </Link>

        <div style={{ marginTop: 20, color: "var(--text-muted)", fontSize: 14 }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#00d4aa", textDecoration: "none", fontWeight: 600 }}>Login here</Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: "var(--ocean-dark)", borderTop: "1px solid var(--border-color)",
        padding: "40px 24px 24px",
      }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 32, marginBottom: 40 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                {LOGO}
                <span style={{ fontFamily: "Syne", fontWeight: 700, color: "#00d4aa" }}>VESTED CAPITAL</span>
              </div>
              <p style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>
                Where AI meets ownership. Growing Nigerian wealth through institutional-grade global market trading.
              </p>
              <a href="https://t.me/vestedcapital" target="_blank" rel="noreferrer"
                style={{ color: "#00d4aa", fontSize: 13, textDecoration: "none", fontWeight: 600 }}>
                📢 Join Our Telegram Channel
              </a>
            </div>
            <div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 16, color: "var(--text-primary)" }}>Quick Links</div>
              {[["Register", "/signup"], ["Login", "/login"], ["Investment Plans", "/plans"]].map(([label, href]) => (
                <div key={label} style={{ marginBottom: 8 }}>
                  <Link href={href} style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: 14 }}>{label}</Link>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 16, color: "var(--text-primary)" }}>Legal</div>
              {["Terms & Conditions", "Privacy Policy"].map((item) => (
                <div key={item} style={{ marginBottom: 8 }}>
                  <span style={{ color: "var(--text-muted)", fontSize: 14, cursor: "pointer" }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: 24, textAlign: "center", color: "var(--text-muted)", fontSize: 12 }}>
            © 2026 Vested Capital Investments. All rights reserved.<br />
            <em>Disclaimer: Investment involves risk. Past performance does not guarantee future results. Only invest what you can afford.</em>
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-ham { display: block !important; }
        }
        @media (min-width: 769px) {
          .mobile-ham { display: none !important; }
        }
      `}</style>
    </div>
  );
}
