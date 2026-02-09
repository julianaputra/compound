<p align="center">
  <img src="public/favicon.svg" alt="Compound Logo" width="80" height="80">
</p>

<h1 align="center">Compound</h1>

<p align="center">
  <strong>Small habits. Remarkable results.</strong>
</p>

<p align="center">
  A beautiful habit tracking app inspired by <em>Atomic Habits</em> by James Clear.<br>
  Build identity-based habits with the 2-minute rule, streak tracking, and XP progression.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind">
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa&logoColor=white" alt="PWA">
</p>

---

## ✨ Features

### 🎯 Identity-Based Habits
Define who you want to become. The goal isn't to read a book—it's to *become a reader*.

### ⚡ 2-Minute Rule
Every habit has an easy version. On tough days, switch to "2-Minute Mode" to keep your streak alive.

### 🔥 Streak Tracking
Never miss twice. Visual warnings remind you when you're about to break your chain.

### 📈 XP & Leveling
Gamified progression system. Earn XP for completing habits and level up your identity.

### 📱 Mobile-First PWA
Install on your home screen for a native app experience. Works offline.

---

## 🎨 Design Philosophy

Inspired by the Atomic Habits book aesthetic:

- **Warm cream background** — Like book pages
- **Coral-orange accents** — The signature Atomic Habits color
- **Clean typography** — Space Grotesk headings, Inter body text
- **Minimalist UI** — Focus on what matters

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for backend)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/compound.git
cd compound

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Supabase URL and anon key to .env

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 📖 How It Works

### The Habit Loop

Based on the four laws of behavior change from Atomic Habits:

1. **Cue** — Set a time and anchor ("After I wake up...")
2. **Craving** — Identity-based motivation ("I am someone who exercises")
3. **Response** — The habit behavior itself
4. **Reward** — XP, streaks, and level progression

### Habit Stacking

Create implementation intentions using the format:

> "After I **[CURRENT HABIT]**, I will **[NEW HABIT]**."

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 18 with Vite |
| **Styling** | Tailwind CSS + Radix UI |
| **Animation** | Framer Motion |
| **Backend** | Supabase (Auth + Database) |
| **Forms** | React Hook Form |
| **Icons** | Lucide React |
| **PWA** | Vite PWA Plugin |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── animations/     # Celebration effects
│   ├── habits/         # HabitCard, HabitForm
│   ├── layout/         # AppShell, BottomNav
│   └── ui/             # Button, Card, Input, etc.
├── context/            # AuthContext
├── lib/
│   ├── hooks/          # useHabits
│   ├── supabase.js     # Supabase client
│   └── utils.js        # Helpers (streak calc, XP, etc.)
├── pages/
│   ├── Dashboard.jsx   # Main habits view
│   ├── Stats.jsx       # Progress & achievements
│   ├── Settings.jsx    # Profile & preferences
│   ├── Login.jsx       # Authentication
│   └── IdentitySetup.jsx
└── App.jsx             # Routes & providers
```

---

## 🎮 Gamification

| Action | XP Earned |
|--------|-----------|
| Complete habit | +10 XP |
| Easy mode completion | +5 XP |
| 7-day streak bonus | +50 XP |
| 30-day streak bonus | +200 XP |

**Levels**: Every 100 XP = 1 Level

---

## 💡 Key Concepts

### "Never Miss Twice"

> "Missing once is an accident. Missing twice is the start of a new habit."

When you miss a day, the app highlights the habit with a warning glow—reminding you to show up today, even if it's just the 2-minute version.

### The 2-Minute Rule

Every habit has a scaled-down version:

- "Read for 30 minutes" → "Read one page"
- "Exercise for an hour" → "Put on workout clothes"
- "Write 1000 words" → "Write one sentence"

---

## 📱 Screenshots

<p align="center">
  <em>Coming soon</em>
</p>

---

## 🤝 Contributing

Contributions are welcome! Please read the contributing guidelines before submitting a PR.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [James Clear](https://jamesclear.com/) for *Atomic Habits*
- [Supabase](https://supabase.com/) for the backend infrastructure
- [Radix UI](https://www.radix-ui.com/) for accessible components
- [Lucide](https://lucide.dev/) for beautiful icons

---

<p align="center">
  <strong>"You do not rise to the level of your goals. You fall to the level of your systems."</strong>
  <br>
  <em>— James Clear</em>
</p>

<p align="center">
  Made with 🧡 for habit builders everywhere
</p>
