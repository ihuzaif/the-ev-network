# ⚡ VoltDrives (`the-ev-network`)

**Autonomous Electric Mobility News & Intelligence Platform** covering **India 🇮🇳** and **Global 🌐** markets across electric vehicles (2W, 3W, 4W, commercial fleets), megawatt charging infrastructure, LFP & solid-state batteries, BESS economics, and automotive semiconductors.

---

## 🧭 System Architecture

```mermaid
flowchart LR
    A["Daily Intelligence<br/>(OEMs, Tariffs, Commodities)"] --> B["5-Agent Pipeline<br/>Scout → Editor → Media → Social → Newsletter"]
    B --> C["Editorial Web Portal<br/>News, Calculators, Polls"]
    B --> D["Owner Admin CMS<br/>/owner"]
    B --> E["Syndication & Social<br/>RSS, Sitemap, X, LinkedIn, IG"]
```

---

## 📊 Coverage & Intelligence Pillars

| Pillar | Focus Areas |
| :--- | :--- |
| **EV Markets** | India & Global 2W/3W/4W, Commercial Fleets, OEM Launches |
| **Charging & Grid** | Highway Corridors, CPO Unit Economics, BESS Peak-Shaving & Tariffs |
| **Battery & Commodities** | LFP vs. NMC Chemistry, Solid-State R&D, Lithium/Nickel/Cobalt Spot |
| **Semiconductors** | SiC Power Electronics, BMS Controllers, Automotive Compute |

---

## ✨ Key Features

- **Editorial Front-End**: Live market barometer & commodity ticker, hero featured grid, regional/category filters, deep-dive article reader with specs tables, in-browser TTS audio player, and FAQ rich snippets.
- **Interactive Tools**: Real-time **EV Cost & Savings Calculator** (`₹` / `$` commuter & CO₂ math) and live **Community Sentiment Polls**.
- **Syndication & SEO**: Built-in RSS 2.0 (`/feed.xml`), XML Sitemap (`/sitemap.xml`), and JSON-LD structured data.

<details>
<summary><strong>🤖 24/7 Autonomous 5-Agent Pipeline</strong></summary>

1. **Scout Agent** — Monitors OEM releases, regulatory updates, and market signals across India and global EV ecosystems.
2. **Editor Agent** — Drafts structured deep-dives with executive takeaways, technical specs tables, and FAQ schemas.
3. **Media Agent** — Generates dynamic SVG banner cards (`1200×630`), newsletter headers (`1200×480`), and image generation prompts.
4. **Social Agent** — Formats channel-native copy for X (threads), LinkedIn (executive memos), and Instagram (4:5 `1080×1350` carousels).
5. **Newsletter Agent** — Compiles editions of *The Volt Dispatch* with top stories and battery index movements.

</details>

<details>
<summary><strong>🛡️ Owner & Editorial Admin Portal (<code>/owner</code>)</strong></summary>

- **Agent Mission Control**: Real-time agent status cards, streaming logs, custom-topic trigger modal, and auto-publish vs. draft-hold toggle.
- **Editorial CMS**: Publish, unpublish, feature, or delete articles, plus a manual article editor.
- **Newsletter & Canva Studio**: SVG banner customizer, Canva dimension presets, and subscriber CSV export.
- **Social Command Hub**: Interactive X, LinkedIn, and Instagram carousel previews with 1-click copy and webhook triggers.

> Configure admin credentials and API keys via environment variables (`.env`) before deploying.

</details>

---

## 🚀 Quick Start

```bash
git clone https://github.com/ihuzaif/the-ev-network.git
cd the-ev-network
npm install
npm start
```

- **Web Portal:** `http://localhost:5000`
- **Admin Portal:** `http://localhost:5000/owner`
- **RSS Feed / Sitemap:** `/feed.xml` • `/sitemap.xml`

### Development & Testing

```bash
# Optional: client hot-reload dev server
cd client && npm run dev

# End-to-end verification
node test-e2e.js
```

Docker (`Dockerfile`, `docker-compose.yml`) and Render (`render.yaml`) configurations are also included for deployment.
