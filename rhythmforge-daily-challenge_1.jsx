import { useState, useEffect, useCallback, useRef } from "react";

// ─── DATA ───────────────────────────────────────────────────────────────────

const CATEGORIES = {
  daily: { label: "Daily Habits", icon: "☀️", color: "#2D8A6E", bg: "#EEFBF5" },
  meds: { label: "Your Medications", icon: "💊", color: "#6C5CE7", bg: "#F3F0FF" },
  warning: { label: "Warning Signs", icon: "🚨", color: "#D35244", bg: "#FFF0ED" },
  nutrition: { label: "Diet & Fluids", icon: "🥑", color: "#D4930D", bg: "#FFF9EC" },
  activity: { label: "Staying Active", icon: "🏃", color: "#2185D0", bg: "#EDF6FF" },
};

const CELEBRATIONS = [
  { emoji: "🎉", text: "Nailed it!" },
  { emoji: "⭐", text: "You're a star!" },
  { emoji: "🧠", text: "Big brain energy!" },
  { emoji: "💪", text: "Heart-smart!" },
  { emoji: "🏆", text: "Champion!" },
  { emoji: "🔥", text: "On fire!" },
  { emoji: "🎯", text: "Bullseye!" },
  { emoji: "✨", text: "Brilliant!" },
  { emoji: "🥇", text: "Gold medal!" },
  { emoji: "👏", text: "Well done!" },
  { emoji: "🌟", text: "Superstar!" },
  { emoji: "💥", text: "Boom! Got it!" },
  { emoji: "❤️‍🔥", text: "Heart hero!" },
];

const ENCOURAGE = [
  { emoji: "💡", text: "Now you know!" },
  { emoji: "📚", text: "Learning is winning!" },
  { emoji: "🌱", text: "Growing stronger!" },
  { emoji: "👍", text: "Good to review!" },
  { emoji: "🔄", text: "You'll get it next time!" },
];

const FLASHCARDS = [
  // ── Daily Habits ──
  { id: 1, cat: "daily", q: "Why should you step on the scale every morning?", a: "Catching fluid buildup early! A gain of 2+ lbs overnight or 5+ lbs in a week means your body may be holding extra water. Weigh yourself every morning — same time, after the bathroom, before eating." },
  { id: 2, cat: "daily", q: "What do the Green, Yellow, and Red zones mean?", a: "🟢 Green = You're stable! Keep doing what you're doing.\n\n🟡 Yellow = Weight up 2–3 lbs, more swelling or breathlessness → Call your care team today.\n\n🔴 Red = Severe breathing trouble, chest pain, or confusion → Call 911 right away." },
  { id: 3, cat: "daily", q: "What should go in your daily symptom diary?", a: "Track these each day: weight, blood pressure, heart rate, swelling (none/mild/moderate), shortness of breath (1–5 scale), energy level, sleep quality, and any new symptoms. Bring your log to every doctor visit!" },
  { id: 4, cat: "daily", q: "True or false: It's okay to skip tracking on days you feel fine.", a: "False! Tracking on good days helps you know what YOUR normal looks like — so you can spot changes earlier. Consistency is what makes your diary valuable to you and your care team." },

  // ── Medications ──
  { id: 5, cat: "meds", q: "What does your ACE inhibitor or ARB do for your heart?", a: "These medicines (like lisinopril, losartan, or valsartan) relax your blood vessels so your heart doesn't have to work as hard. They also help protect your heart's shape and size over time. Side note: a dry cough can happen with ACE inhibitors — tell your doctor if it bothers you." },
  { id: 6, cat: "meds", q: "Why might your doctor prescribe Entresto (sacubitril/valsartan)?", a: "Entresto is a combination medicine that does double duty — it helps relax blood vessels AND helps your body get rid of extra salt and water. Studies show it helps people with heart failure live longer and stay out of the hospital. You can't take it with an ACE inhibitor at the same time." },
  { id: 7, cat: "meds", q: "What do beta blockers do, and why might you feel tired at first?", a: "Beta blockers (like carvedilol or metoprolol) slow your heart rate and lower blood pressure, helping your heart pump more efficiently. You may feel tired or sluggish when starting — this usually gets better after a few weeks. Don't stop them suddenly!" },
  { id: 8, cat: "meds", q: "What are SGLT2 inhibitors and why are they exciting for heart failure?", a: "SGLT2 inhibitors (like dapagliflozin/Farxiga or empagliflozin/Jardiance) were originally diabetes medicines, but they also protect the heart and kidneys — even if you don't have diabetes! They help your body get rid of extra sugar and fluid through urine. You may urinate more often at first." },
  { id: 9, cat: "meds", q: "What do your 'water pills' (diuretics) do?", a: "Diuretics like furosemide (Lasix) help your kidneys flush out extra fluid — reducing swelling and making it easier to breathe. Watch for: dizziness, muscle cramps, or increased thirst. Your doctor may adjust the dose based on your daily weight." },
  { id: 10, cat: "meds", q: "Why is it so important to take your heart meds every single day?", a: "Missing even a few doses can cause rapid fluid buildup, worsening symptoms, and could land you in the hospital. Tips: take meds at the same time daily, use a pill organizer, set phone alarms, and refill prescriptions before they run out. Never stop a medication without talking to your doctor first." },
  { id: 11, cat: "meds", q: "What is an MRA (like spironolactone), and why might you take one?", a: "MRAs (mineralocorticoid receptor antagonists) block a hormone called aldosterone that can damage your heart. Spironolactone and eplerenone help reduce fluid and protect your heart muscle. Important: they can raise potassium levels, so you'll need regular blood tests." },
  { id: 12, cat: "meds", q: "True or false: If a medicine makes you feel worse, you should stop it right away.", a: "False! Some heart failure medicines cause temporary side effects (tiredness, dizziness) that improve over time. Stopping suddenly can be dangerous. Always call your care team before changing anything — they can adjust the dose or timing to help." },

  // ── Warning Signs ──
  { id: 13, cat: "warning", q: "Can you name the 'FACES' of heart failure warning signs?", a: "F — Fatigue (unusual tiredness)\nA — Activities limited (harder to do normal things)\nC — Congestion (coughing or wheezing)\nE — Edema (swelling in legs, ankles, belly)\nS — Shortness of breath\n\nIf you notice these getting worse, call your care team — don't wait!" },
  { id: 14, cat: "warning", q: "When should you call 911 immediately?", a: "Call 911 for:\n• Severe trouble breathing that won't let up\n• Chest pain or pressure that doesn't go away\n• Fainting or passing out\n• Coughing up pink or foamy mucus\n• Sudden confusion or can't think clearly\n\nDon't drive yourself — let the paramedics help." },
  { id: 15, cat: "warning", q: "Why is it harder to breathe when you lie flat?", a: "When you lie flat, fluid shifts toward your lungs, making breathing harder. This is called orthopnea. Try sleeping propped up on 2–3 pillows or in a recliner. If you wake up gasping for air at night, that's a sign of worsening fluid — contact your care team right away." },
  { id: 16, cat: "warning", q: "Your ankles are more swollen than yesterday. What should you do?", a: "Check your weight — if it's up 2+ lbs from yesterday, you may be retaining fluid. Elevate your legs, limit salt and fluids today, and call your care team. They may want to adjust your diuretic dose. Don't ignore swelling — it's your body's early warning system!" },

  // ── Diet & Fluids ──
  { id: 17, cat: "nutrition", q: "How much sodium (salt) should you have per day?", a: "Aim for less than 2,000 mg per day — that's less than 1 teaspoon of table salt! Tips: read every label, avoid canned and processed foods, skip the salt shaker, and flavor with herbs, lemon, garlic, and spices instead." },
  { id: 18, cat: "nutrition", q: "Why might your doctor limit how much you drink?", a: "When your heart is weak, extra fluid can build up and cause swelling and breathing problems. A common limit is 6–8 cups (48–64 oz) per day. Remember: soup, ice cream, popsicles, gelatin, and ice all count as fluids!" },
  { id: 19, cat: "nutrition", q: "Which 'healthy' foods are secretly high in sodium?", a: "Sneaky sodium sources: bread & rolls, cottage cheese, canned vegetables (even 'low sodium'), deli turkey, frozen 'healthy' meals, salad dressings, condiments like ketchup & soy sauce, and restaurant food in general. Always check the label!" },
  { id: 20, cat: "nutrition", q: "What's a heart-healthy plate look like?", a: "Fill half your plate with vegetables and fruit, one quarter with lean protein (fish, chicken, beans), and one quarter with whole grains. Choose fresh or frozen over canned. Use olive oil instead of butter. And make water your go-to drink!" },

  // ── Activity ──
  { id: 21, cat: "activity", q: "Is exercise really safe with heart failure?", a: "Yes! Regular gentle exercise is one of the BEST things you can do. It strengthens your heart, improves circulation, boosts energy, and lifts your mood. Start with 5–10 minutes of walking and gradually increase. Always check with your care team first." },
  { id: 22, cat: "activity", q: "What happens in cardiac rehab?", a: "Cardiac rehab is a supervised exercise and education program just for heart patients. You get: monitored exercise sessions, nutrition counseling, stress management, medication education, and lifestyle coaching. It's one of the most effective ways to feel better and stay out of the hospital!" },
  { id: 23, cat: "activity", q: "What activities should you be careful about?", a: "Use caution with: heavy lifting or straining (like shoveling snow), exercising in extreme heat or cold, pushing through unusual fatigue or dizziness, and hot tubs or saunas. The key is pacing — break big tasks into smaller steps and rest when you need to." },
  { id: 24, cat: "activity", q: "What's the 'talk test' for exercise?", a: "If you can talk comfortably while exercising, you're at a good intensity. If you're too breathless to speak, slow down. If you could easily sing, you might push a little harder! This simple test helps you find your sweet spot without any fancy equipment." },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── CONFETTI / BALLOONS ────────────────────────────────────────────────────

function Confetti({ active }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#6C5CE7", "#FF8A5C", "#2D8A6E", "#F78FB3", "#3DC1D3", "#E77F67", "#778BEB"];
    const emojis = ["🎈", "🎉", "⭐", "❤️", "✨", "💫", "🌟", "🎊"];

    particles.current = [];
    for (let i = 0; i < 60; i++) {
      particles.current.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * canvas.width * 0.6,
        y: canvas.height + 10,
        vx: (Math.random() - 0.5) * 8,
        vy: -(Math.random() * 14 + 8),
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.18 + Math.random() * 0.1,
        opacity: 1,
        type: Math.random() > 0.7 ? "emoji" : "rect",
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles.current) {
        p.x += p.vx;
        p.vy += p.gravity;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.vx *= 0.99;
        if (p.y > canvas.height + 40) { p.opacity -= 0.05; }
        if (p.opacity <= 0) continue;
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        if (p.type === "emoji") {
          ctx.font = `${p.size * 2.5}px sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText(p.emoji, 0, 0);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4);
        }
        ctx.restore();
      }
      if (alive) animRef.current = requestAnimationFrame(animate);
    }
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
        pointerEvents: "none", zIndex: 9999,
      }}
    />
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

export default function RhythmForgeDailyChallenge() {
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState("daily"); // daily | full
  const [selectedCats, setSelectedCats] = useState(Object.keys(CATEGORIES));
  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState([]);
  const [animOut, setAnimOut] = useState(null);
  const [showCelebration, setShowCelebration] = useState(null);
  const [showEncourage, setShowEncourage] = useState(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [dailyComplete, setDailyComplete] = useState(false);

  const card = deck[idx];
  const total = deck.length;
  const knew = results.filter((r) => r === "knew").length;
  const review = results.filter((r) => r === "review").length;

  const startSession = useCallback((sessionMode) => {
    let cards;
    if (sessionMode === "daily") {
      cards = shuffle(FLASHCARDS).slice(0, 5);
    } else {
      cards = shuffle(FLASHCARDS.filter((c) => selectedCats.includes(c.cat)));
    }
    if (cards.length === 0) return;
    setMode(sessionMode);
    setDeck(cards);
    setIdx(0);
    setFlipped(false);
    setResults([]);
    setAnimOut(null);
    setShowCelebration(null);
    setShowEncourage(null);
    setStreak(0);
    setScreen("quiz");
  }, [selectedCats]);

  const handleAnswer = useCallback((type) => {
    if (type === "knew") {
      const cel = pickRandom(CELEBRATIONS);
      setShowCelebration(cel);
      setConfettiActive(true);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
      setTotalCorrect((t) => t + 1);
      setTimeout(() => { setConfettiActive(false); }, 2000);
    } else {
      setShowEncourage(pickRandom(ENCOURAGE));
      setStreak(0);
    }

    setTimeout(() => {
      setAnimOut(type);
      setTimeout(() => {
        setResults((prev) => [...prev, type]);
        setFlipped(false);
        setAnimOut(null);
        setShowCelebration(null);
        setShowEncourage(null);
        if (idx + 1 >= total) {
          if (mode === "daily") setDailyComplete(true);
          setScreen("results");
        } else {
          setIdx((i) => i + 1);
        }
      }, 400);
    }, type === "knew" ? 1200 : 800);
  }, [idx, total, mode]);

  const toggleCat = (key) => {
    setSelectedCats((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const filteredCount = FLASHCARDS.filter((c) => selectedCats.includes(c.cat)).length;
  const pct = total > 0 ? Math.round((knew / total) * 100) : 0;

  const getResultMessage = () => {
    if (pct === 100) return "Perfect score! You're a heart failure expert! 🏆";
    if (pct >= 80) return "Amazing work! You really know your stuff! 🌟";
    if (pct >= 60) return "Great job! A few more to review and you'll ace it! 💪";
    if (pct >= 40) return "Good effort! Each review makes you stronger! 🌱";
    return "Every expert was once a beginner. Keep going! 📚";
  };

  const getResultEmoji = () => {
    if (pct === 100) return "🏆";
    if (pct >= 80) return "🌟";
    if (pct >= 60) return "💪";
    if (pct >= 40) return "🌱";
    return "📚";
  };

  // ── STYLES ──
  const displayFont = `'Playfair Display', 'Georgia', serif`;
  const bodyFont = `'Nunito', 'Segoe UI', sans-serif`;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Playfair+Display:wght@600;700;800&display=swap');

        .rf-root {
          min-height: 100vh;
          background: linear-gradient(170deg, #FDFCFA 0%, #F0EDE8 40%, #E8E3DC 100%);
          font-family: ${bodyFont};
          color: #2C2A26;
          overflow-x: hidden;
          position: relative;
        }
        .rf-root * { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── BRAND BAR ── */
        .rf-brand {
          display: flex; align-items: center; justify-content: center;
          gap: 8px; padding: 18px 20px 4px; opacity: 0.65;
        }
        .rf-brand-logo {
          width: 20px; height: 20px;
          background: linear-gradient(135deg, #D35244, #E8795A);
          border-radius: 5px; position: relative;
        }
        .rf-brand-logo::after {
          content: '♡'; position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%); color: #fff; font-size: 11px;
        }
        .rf-brand-name {
          font-size: 12px; font-weight: 800; letter-spacing: 2px;
          text-transform: uppercase; color: #8A857D;
        }

        /* ── HEADER ── */
        .rf-header {
          text-align: center; padding: 12px 20px 8px;
        }
        .rf-header h1 {
          font-family: ${displayFont};
          font-size: 28px; font-weight: 800;
          background: linear-gradient(135deg, #1B4332 0%, #2D8A6E 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text; line-height: 1.3;
        }
        .rf-header .rf-subtitle {
          font-size: 14px; color: #8A857D; font-weight: 600; margin-top: 4px;
        }

        /* ── STREAK BADGE ── */
        .rf-streak-row {
          display: flex; justify-content: center; gap: 16px;
          margin: 12px 0 4px;
        }
        .rf-streak-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: #fff; border-radius: 24px; padding: 6px 14px;
          font-size: 13px; font-weight: 700; color: #5A5650;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }

        /* ── HOME ── */
        .rf-home { max-width: 480px; margin: 0 auto; padding: 0 20px 40px; }

        .rf-daily-card {
          background: linear-gradient(135deg, #1B4332 0%, #2D8A6E 50%, #34A77B 100%);
          border-radius: 22px; padding: 28px 24px; margin: 20px 0;
          color: #fff; text-align: center; cursor: pointer;
          transition: all 0.3s; position: relative; overflow: hidden;
          box-shadow: 0 8px 32px rgba(27,67,50,0.2);
        }
        .rf-daily-card:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(27,67,50,0.3); }
        .rf-daily-card::before {
          content: ''; position: absolute; top: -50%; right: -30%;
          width: 200px; height: 200px; border-radius: 50%;
          background: rgba(255,255,255,0.06);
        }
        .rf-daily-card::after {
          content: ''; position: absolute; bottom: -40%; left: -20%;
          width: 160px; height: 160px; border-radius: 50%;
          background: rgba(255,255,255,0.04);
        }
        .rf-daily-icon { font-size: 40px; margin-bottom: 8px; position: relative; z-index: 1; }
        .rf-daily-title {
          font-family: ${displayFont}; font-size: 22px; font-weight: 700;
          margin-bottom: 6px; position: relative; z-index: 1;
        }
        .rf-daily-desc {
          font-size: 14px; opacity: 0.85; font-weight: 500;
          position: relative; z-index: 1;
        }
        .rf-daily-done {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.2); border-radius: 20px;
          padding: 4px 14px; font-size: 12px; font-weight: 700;
          margin-top: 10px; position: relative; z-index: 1;
        }

        .rf-divider {
          display: flex; align-items: center; gap: 12px; margin: 24px 0 18px;
        }
        .rf-divider-line { flex: 1; height: 1px; background: #D5D0C8; }
        .rf-divider-text {
          font-size: 11px; font-weight: 800; letter-spacing: 2px;
          text-transform: uppercase; color: #A09A92;
        }

        .rf-cat-list { display: flex; flex-direction: column; gap: 6px; }
        .rf-cat-row {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 14px; border-radius: 14px; background: #fff;
          cursor: pointer; transition: all 0.2s;
          border: 2px solid transparent;
          box-shadow: 0 1px 4px rgba(0,0,0,0.03);
        }
        .rf-cat-row:hover { box-shadow: 0 3px 12px rgba(0,0,0,0.06); }
        .rf-cat-row.sel { border-color: #2D8A6E; background: #F5FDF9; }
        .rf-cat-check {
          width: 22px; height: 22px; border-radius: 7px;
          border: 2.5px solid #C8C3BB; display: flex; align-items: center;
          justify-content: center; transition: all 0.2s; flex-shrink: 0;
        }
        .rf-cat-row.sel .rf-cat-check { background: #2D8A6E; border-color: #2D8A6E; }
        .rf-cat-emoji { font-size: 20px; }
        .rf-cat-name { font-weight: 700; font-size: 14px; flex: 1; }
        .rf-cat-cnt {
          font-size: 11px; color: #A09A92; font-weight: 700;
          background: #F0EDE8; border-radius: 20px; padding: 2px 10px;
        }

        .rf-full-btn {
          display: block; width: 100%; margin-top: 20px;
          padding: 15px; border: 2.5px solid #1B4332; border-radius: 14px;
          background: transparent; color: #1B4332;
          font-family: ${bodyFont}; font-size: 15px; font-weight: 800;
          cursor: pointer; transition: all 0.25s;
        }
        .rf-full-btn:hover:not(:disabled) { background: #1B4332; color: #fff; }
        .rf-full-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        /* ── QUIZ ── */
        .rf-quiz { max-width: 520px; margin: 0 auto; padding: 0 20px 40px; }
        .rf-prog-wrap { margin: 4px 0 4px; }
        .rf-prog-bar {
          height: 8px; background: #DDD8D1; border-radius: 4px; overflow: hidden;
        }
        .rf-prog-fill {
          height: 100%; border-radius: 4px; transition: width 0.5s ease;
          background: linear-gradient(90deg, #2D8A6E, #4ECDC4);
        }
        .rf-prog-info {
          display: flex; justify-content: space-between; align-items: center;
          font-size: 12px; color: #8A857D; font-weight: 700; margin: 6px 0 16px;
        }
        .rf-streak-live {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 12px; font-weight: 800;
          color: #D4930D;
        }

        .rf-tag {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 800; text-transform: uppercase;
          letter-spacing: 1.2px; margin-bottom: 12px; padding: 5px 14px;
          border-radius: 24px;
        }

        /* ── FLIP CARD ── */
        .rf-card-wrap {
          perspective: 1200px; width: 100%; min-height: 280px;
          cursor: pointer; margin-bottom: 16px;
        }
        .rf-card-inner {
          position: relative; width: 100%; min-height: 280px;
          transition: transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1);
          transform-style: preserve-3d;
        }
        .rf-card-inner.flipped { transform: rotateY(180deg); }
        .rf-card-inner.out-knew { animation: swipeRight 0.4s forwards; }
        .rf-card-inner.out-review { animation: swipeLeft 0.4s forwards; }

        @keyframes swipeRight {
          to { transform: translateX(130%) rotate(12deg); opacity: 0; }
        }
        @keyframes swipeLeft {
          to { transform: translateX(-130%) rotate(-12deg); opacity: 0; }
        }

        .rf-face {
          position: absolute; top: 0; left: 0; width: 100%;
          min-height: 280px; backface-visibility: hidden;
          border-radius: 22px; padding: 28px 24px;
          display: flex; flex-direction: column; justify-content: center;
        }
        .rf-front {
          background: #fff;
          box-shadow: 0 4px 24px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04);
          border-left: 6px solid #2D8A6E;
        }
        .rf-back {
          background: linear-gradient(135deg, #1B4332 0%, #2D8A6E 60%, #34A77B 100%);
          color: #fff; transform: rotateY(180deg);
          box-shadow: 0 4px 24px rgba(27,67,50,0.15);
        }
        .rf-side-label {
          font-size: 10px; font-weight: 800; text-transform: uppercase;
          letter-spacing: 2.5px; margin-bottom: 14px;
        }
        .rf-front .rf-side-label { color: #2D8A6E; }
        .rf-back .rf-side-label { color: rgba(255,255,255,0.5); }
        .rf-q-text {
          font-family: ${displayFont};
          font-size: 19px; line-height: 1.55; font-weight: 600;
        }
        .rf-a-text {
          font-size: 15px; line-height: 1.7; font-weight: 600;
          white-space: pre-line;
        }
        .rf-tap-hint {
          margin-top: 16px; text-align: center;
          font-size: 12px; color: #B5B0A8; font-weight: 600;
        }

        /* ── CELEBRATION OVERLAY ── */
        .rf-celeb-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; pointer-events: none; z-index: 9998;
        }
        .rf-celeb-emoji {
          font-size: 72px;
          animation: celebPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .rf-celeb-text {
          font-family: ${displayFont};
          font-size: 28px; font-weight: 800; color: #1B4332;
          margin-top: 8px; text-shadow: 0 2px 12px rgba(255,255,255,0.8);
          animation: celebSlide 0.5s ease-out;
        }
        @keyframes celebPop {
          0% { transform: scale(0) rotate(-20deg); opacity: 0; }
          60% { transform: scale(1.3) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes celebSlide {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }

        .rf-enc-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; pointer-events: none; z-index: 9998;
        }
        .rf-enc-emoji { font-size: 56px; animation: celebPop 0.4s ease; }
        .rf-enc-text {
          font-size: 20px; font-weight: 800; color: #6C5CE7;
          margin-top: 6px; animation: celebSlide 0.4s ease;
        }

        /* ── ANSWER BTNS ── */
        .rf-ans-row { display: flex; gap: 10px; }
        .rf-ans-btn {
          flex: 1; padding: 14px; border-radius: 14px;
          font-family: ${bodyFont}; font-size: 15px; font-weight: 800;
          cursor: pointer; transition: all 0.2s; border: 2.5px solid;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .rf-btn-review { background: #FFF5F0; border-color: #D35244; color: #8B2E1A; }
        .rf-btn-review:hover { background: #D35244; color: #fff; }
        .rf-btn-knew { background: #EEFBF5; border-color: #2D8A6E; color: #1B4332; }
        .rf-btn-knew:hover { background: #2D8A6E; color: #fff; }

        /* ── RESULTS ── */
        .rf-results { max-width: 480px; margin: 0 auto; padding: 0 20px 40px; text-align: center; }
        .rf-result-badge {
          font-size: 80px; margin: 16px 0 8px;
          animation: celebPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .rf-result-title {
          font-family: ${displayFont}; font-size: 26px; font-weight: 800;
          color: #1B4332; margin-bottom: 4px;
        }
        .rf-result-msg {
          font-size: 15px; color: #6B6560; font-weight: 600;
          margin-bottom: 24px; line-height: 1.5;
        }

        .rf-score-ring {
          width: 130px; height: 130px; border-radius: 50%;
          background: conic-gradient(#2D8A6E calc(var(--pct) * 1%), #E8E3DC 0%);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px; position: relative;
        }
        .rf-score-inner {
          width: 104px; height: 104px; border-radius: 50%;
          background: #FDFCFA; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
        }
        .rf-score-pct {
          font-family: ${displayFont}; font-size: 36px; font-weight: 800;
          color: #1B4332; line-height: 1;
        }
        .rf-score-sub { font-size: 11px; color: #8A857D; font-weight: 700; margin-top: 2px; }

        .rf-stats-row {
          display: flex; justify-content: center; gap: 28px; margin-bottom: 24px;
        }
        .rf-stat-item { text-align: center; }
        .rf-stat-num {
          font-family: ${displayFont}; font-size: 28px; font-weight: 700;
        }
        .rf-stat-label { font-size: 11px; color: #8A857D; font-weight: 700; margin-top: 2px; }

        .rf-res-btns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
        .rf-res-btn {
          padding: 12px 22px; border-radius: 12px;
          font-family: ${bodyFont}; font-size: 13px; font-weight: 800;
          cursor: pointer; transition: all 0.25s;
          border: 2.5px solid #1B4332; background: transparent; color: #1B4332;
        }
        .rf-res-btn:hover { background: #1B4332; color: #fff; }
        .rf-res-btn.primary {
          background: #1B4332; color: #fff; border-color: #1B4332;
        }
        .rf-res-btn.primary:hover { background: #2D8A6E; border-color: #2D8A6E; }
      `}</style>

      <Confetti active={confettiActive} />

      {showCelebration && (
        <div className="rf-celeb-overlay">
          <div className="rf-celeb-emoji">{showCelebration.emoji}</div>
          <div className="rf-celeb-text">{showCelebration.text}</div>
        </div>
      )}
      {showEncourage && !showCelebration && (
        <div className="rf-enc-overlay">
          <div className="rf-enc-emoji">{showEncourage.emoji}</div>
          <div className="rf-enc-text">{showEncourage.text}</div>
        </div>
      )}

      <div className="rf-root">
        {/* BRAND */}
        <div className="rf-brand">
          <div className="rf-brand-logo" />
          <span className="rf-brand-name">RhythmForge</span>
        </div>

        {/* ═══ HOME ═══ */}
        {screen === "home" && (
          <>
            <div className="rf-header">
              <h1>Daily Heart Challenge</h1>
              <p className="rf-subtitle">Learn something new every day</p>
            </div>

            {(totalCorrect > 0 || bestStreak > 0) && (
              <div className="rf-streak-row">
                {totalCorrect > 0 && (
                  <div className="rf-streak-badge">⭐ {totalCorrect} correct</div>
                )}
                {bestStreak > 1 && (
                  <div className="rf-streak-badge">🔥 {bestStreak} best streak</div>
                )}
              </div>
            )}

            <div className="rf-home">
              <div
                className="rf-daily-card"
                onClick={() => !dailyComplete && startSession("daily")}
                style={dailyComplete ? { opacity: 0.7, cursor: "default" } : {}}
              >
                <div className="rf-daily-icon">{dailyComplete ? "✅" : "🫀"}</div>
                <div className="rf-daily-title">
                  {dailyComplete ? "Challenge Complete!" : "Today's Challenge"}
                </div>
                <div className="rf-daily-desc">
                  {dailyComplete
                    ? "Great job! Come back tomorrow for a fresh set."
                    : "5 quick questions to keep your heart knowledge sharp"}
                </div>
                {dailyComplete && (
                  <div className="rf-daily-done">
                    ✓ Done for today
                  </div>
                )}
              </div>

              <div className="rf-divider">
                <div className="rf-divider-line" />
                <span className="rf-divider-text">Or Study by Topic</span>
                <div className="rf-divider-line" />
              </div>

              <div className="rf-cat-list">
                {Object.entries(CATEGORIES).map(([key, cat]) => {
                  const count = FLASHCARDS.filter((c) => c.cat === key).length;
                  const sel = selectedCats.includes(key);
                  return (
                    <div
                      key={key}
                      className={`rf-cat-row ${sel ? "sel" : ""}`}
                      onClick={() => toggleCat(key)}
                    >
                      <div className="rf-cat-check">
                        {sel && (
                          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                            <path d="M3 7.5L5.5 10L11 4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span className="rf-cat-emoji">{cat.icon}</span>
                      <span className="rf-cat-name">{cat.label}</span>
                      <span className="rf-cat-cnt">{count}</span>
                    </div>
                  );
                })}
              </div>

              <button
                className="rf-full-btn"
                disabled={filteredCount === 0}
                onClick={() => startSession("full")}
              >
                Study Selected — {filteredCount} card{filteredCount !== 1 ? "s" : ""}
              </button>
            </div>
          </>
        )}

        {/* ═══ QUIZ ═══ */}
        {screen === "quiz" && card && (
          <>
            <div className="rf-header">
              <h1>{mode === "daily" ? "Daily Challenge" : "Study Session"}</h1>
            </div>
            <div className="rf-quiz">
              <div className="rf-prog-wrap">
                <div className="rf-prog-bar">
                  <div className="rf-prog-fill" style={{ width: `${((idx + 1) / total) * 100}%` }} />
                </div>
              </div>
              <div className="rf-prog-info">
                <span>{idx + 1} of {total}</span>
                <span>✓ {knew} · ↻ {review}</span>
                {streak > 1 && (
                  <span className="rf-streak-live">🔥 {streak} streak</span>
                )}
              </div>

              <div
                className="rf-tag"
                style={{
                  color: CATEGORIES[card.cat].color,
                  background: CATEGORIES[card.cat].bg,
                }}
              >
                {CATEGORIES[card.cat].icon} {CATEGORIES[card.cat].label}
              </div>

              <div className="rf-card-wrap" onClick={() => !showCelebration && !showEncourage && setFlipped((f) => !f)}>
                <div className={`rf-card-inner ${flipped ? "flipped" : ""} ${animOut ? `out-${animOut}` : ""}`}>
                  <div className="rf-face rf-front" style={{ borderLeftColor: CATEGORIES[card.cat].color }}>
                    <div className="rf-side-label">Question</div>
                    <div className="rf-q-text">{card.q}</div>
                    {!flipped && <div className="rf-tap-hint">Tap to reveal answer</div>}
                  </div>
                  <div className="rf-face rf-back">
                    <div className="rf-side-label">Answer</div>
                    <div className="rf-a-text">{card.a}</div>
                  </div>
                </div>
              </div>

              {flipped && !showCelebration && !showEncourage && (
                <div className="rf-ans-row">
                  <button className="rf-ans-btn rf-btn-review" onClick={() => handleAnswer("review")}>
                    ↻ Review
                  </button>
                  <button className="rf-ans-btn rf-btn-knew" onClick={() => handleAnswer("knew")}>
                    ✓ Got It!
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* ═══ RESULTS ═══ */}
        {screen === "results" && (
          <>
            <div className="rf-header">
              <h1>{mode === "daily" ? "Challenge Complete!" : "Session Complete!"}</h1>
            </div>
            <div className="rf-results">
              <div className="rf-result-badge">{getResultEmoji()}</div>

              <div className="rf-score-ring" style={{ "--pct": pct }}>
                <div className="rf-score-inner">
                  <div className="rf-score-pct">{pct}%</div>
                  <div className="rf-score-sub">Score</div>
                </div>
              </div>

              <div className="rf-stats-row">
                <div className="rf-stat-item">
                  <div className="rf-stat-num" style={{ color: "#2D8A6E" }}>{knew}</div>
                  <div className="rf-stat-label">Got It</div>
                </div>
                <div className="rf-stat-item">
                  <div className="rf-stat-num" style={{ color: "#D35244" }}>{review}</div>
                  <div className="rf-stat-label">Review</div>
                </div>
                {bestStreak > 1 && (
                  <div className="rf-stat-item">
                    <div className="rf-stat-num" style={{ color: "#D4930D" }}>{bestStreak}</div>
                    <div className="rf-stat-label">Best Streak</div>
                  </div>
                )}
              </div>

              <div className="rf-result-msg">{getResultMessage()}</div>

              <div className="rf-res-btns">
                {review > 0 && (
                  <button
                    className="rf-res-btn primary"
                    onClick={() => {
                      const missed = deck.filter((_, i) => results[i] === "review");
                      setDeck(shuffle(missed));
                      setIdx(0);
                      setFlipped(false);
                      setResults([]);
                      setStreak(0);
                      setScreen("quiz");
                    }}
                  >
                    Review Missed ({review})
                  </button>
                )}
                <button className="rf-res-btn" onClick={() => startSession(mode)}>
                  Play Again
                </button>
                <button className="rf-res-btn" onClick={() => setScreen("home")}>
                  Back Home
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
