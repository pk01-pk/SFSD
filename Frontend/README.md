# SFSD Portal — Student Fee Sponsorship & Donor Matching System

A role-based React portal connecting students who need fee sponsorship with donors who fund them, managed by an admin team.

## Quick start

```bash
cd sfsd
npm install
npm start
```
Opens at **http://localhost:3000**

---

## Role-based design system

The entire visual identity is driven by a single `data-role` attribute set on `<html>` at login. CSS custom properties cascade from there — **no component contains a role color hardcoded**, so adding a 4th role later only means adding a new token block in `tokens.css`.

| Role        | Accent color      | Lands on            | Sidebar groups                          |
|-------------|--------------------|-----------------------|------------------------------------------|
| **Admin**   | Indigo `#6366f1`   | Admin Dashboard       | Overview · People · Operations · Finance |
| **Student** | Amber `#f59e0b`    | Student Dashboard     | My Portal · Finance                      |
| **Donor**   | Emerald `#10b981`  | Donor Dashboard       | Giving · History                         |

### How role separation is enforced — not just styled

This is the part that matters for "quality code that distinguishes roles clearly":

1. **`ROLE_PAGES` registry in `App.jsx`** — a per-role object literal mapping page IDs to components. A student's `activePage` can *only* ever resolve to a component listed under `ROLE_PAGES.student`. There's no shared route table with conditional rendering inside each page; if a page isn't in a role's registry, it's structurally unreachable for that role, and falls back to that role's own dashboard.
2. **`NAV_CONFIG` in `Sidebar.jsx`** — sidebar links are generated from the same kind of per-role config, so the nav a person sees is always in sync with what they're allowed to open.
3. **Folder structure mirrors the access boundary**: `pages/admin/`, `pages/student/`, `pages/donor/` for role-exclusive screens, `pages/shared/` only for the few screens (Payments, Profile) that are intentionally available to everyone but render different content per role *internally* (e.g. `PaymentsPage` shows disbursements-received for students, pledges-given for donors, full ledger for admins).
4. **`AppContext`** sets `data-role` on login and clears it on logout — the single mutation point for the entire theme.

---

## Project structure

```
sfsd/
├── public/
│   └── index.html                     ← Loads DM Sans / DM Mono
└── src/
    ├── index.js
    ├── App.jsx                        ← ROLE_PAGES registry + shell
    │
    ├── styles/
    │   ├── tokens.css                 ← Role-keyed CSS custom properties
    │   └── global.css                 ← Layout, components, utilities
    │
    ├── context/
    │   └── AppContext.jsx             ← login/logout, sets data-role, demo users
    │
    ├── data/
    │   └── mockData.js                ← Shared mock dataset + formatters
    │
    ├── components/
    │   ├── Sidebar.jsx                ← NAV_CONFIG per role
    │   ├── Topbar.jsx
    │   └── shared/
    │       └── index.jsx              ← Button, Badge, Card, Section, StatCard,
    │                                     Field/Input/Select/Textarea/Checkbox,
    │                                     SlidePanel, DetailRow, Tabs, EmptyState,
    │                                     Progress, SortTh, STATUS_VARIANT map
    │
    └── pages/
        ├── LoginPage.jsx              ← Role-select + live-themed login form
        │
        ├── admin/
        │   ├── AdminDashboard.jsx     ← KPIs, charts, recent apps, alerts
        │   ├── StudentsPage.jsx       ← Sortable/searchable table + detail panel
        │   ├── DonorsPage.jsx         ← Donor card grid + detail panel
        │   ├── ApplicationsPage.jsx   ← Review queue, approve/flag/reject
        │   ├── MatchingPage.jsx       ← Weighted matching engine + score rings
        │   └── AnalyticsPage.jsx      ← Tabbed: overview/apps/donors/disbursements
        │
        ├── student/
        │   ├── StudentDashboard.jsx   ← Funding banner, docs checklist
        │   ├── ApplyPage.jsx          ← 4-step sponsorship application
        │   └── MyApplicationsPage.jsx ← Application history + detail panel
        │
        ├── donor/
        │   ├── DonorDashboard.jsx     ← Giving history, suggested matches
        │   ├── DonorMatchingPage.jsx  ← Swipeable match cards, pledge/decline
        │   └── ImpactPage.jsx         ← Giving trend chart, students helped
        │
        └── shared/
            ├── PaymentsPage.jsx       ← Role-aware: ledger / disbursements / pledges
            └── ProfilePage.jsx        ← Role-aware: tabs adapt fields per role
```

---

## Demo logins

Select a role on the login screen — any email/password works.

| Role    | Demo user        |
|---------|-------------------|
| Admin   | Alex Odhiambo     |
| Student | Amara Kamau       |
| Donor   | Dana Donor        |

---

## Dependencies

| Package         | Purpose                    |
|-----------------|----------------------------|
| react 18        | UI framework               |
| recharts        | All charts and graphs      |
| lucide-react    | Icon set                   |

Fonts (DM Sans / DM Mono) load from Google Fonts in `public/index.html`.
