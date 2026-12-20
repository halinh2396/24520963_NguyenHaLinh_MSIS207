import { useState } from 'react';
import { DeveloperCard } from './components/DeveloperCard';
import { ScientistDirectory } from './components/ScientistDirectory';
import { PubgMatchTelemetry } from './components/PubgMatchTelemetry';
import DrumMachine from './homeworks/DrumMachine/DrumMachine.jsx';
import GrandPiano88 from './homeworks/GrandPiano88/GrandPiano88.jsx';
import KraftonPubgVnArena from './homeworks/KraftonPubgVnArena/KraftonPubgVnArena.jsx';
import './App.css';

const NAV_TABS = Object.freeze([
  { id: 'all', label: 'All Modules' },
  { id: 'ex', label: 'EX1–EX3 (In-Class)' },
  { id: 'hw1', label: 'HW1: DrumMachine' },
  { id: 'hw2', label: 'HW2: GrandPiano88' },
  { id: 'hw3', label: 'HW3: PVS Arena' },
]);

export default function App() {
  const [selectedSquadId, setSelectedSquadId] = useState('te');
  const [activeTab, setActiveTab] = useState('all');

  const showEx = activeTab === 'all' || activeTab === 'ex';
  const showHw1 = activeTab === 'all' || activeTab === 'hw1';
  const showHw2 = activeTab === 'all' || activeTab === 'hw2';
  const showHw3 = activeTab === 'all' || activeTab === 'hw3';

  return (
    <main className="app-shell">
      <header className="site-header">
        <p className="eyebrow">PUBG VIETNAM ESPORTS • MSIS207 LAB 3</p>
        <h1>ProGamer Hub</h1>
        <p className="intro">
          Developer profile, pioneer directory, esports intelligence, and Web Audio/Arena homeworks.
        </p>

        <nav className="module-nav" aria-label="Module navigation">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'nav-tab-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {showEx && (
        <>
          <section className="app-section" aria-labelledby="profile-title">
            <h2 id="profile-title">EX1 — Developer Profile</h2>
            <DeveloperCard />
          </section>

          <section className="app-section" aria-labelledby="directory-title">
            <h2 id="directory-title" className="visually-hidden">
              EX2 — Pioneer Directory
            </h2>
            <ScientistDirectory />
          </section>

          <section className="app-section" aria-labelledby="pubg-title">
            <h2 id="pubg-title">EX3 — PUBG Live Radar</h2>
            <PubgMatchTelemetry
              squadId={selectedSquadId}
              onSquadChange={setSelectedSquadId}
            />
          </section>
        </>
      )}

      {showHw1 && (
        <section className="app-section" aria-labelledby="hw1-title">
          <h2 id="hw1-title">HW1 — DrumMachine Studio</h2>
          <DrumMachine />
        </section>
      )}

      {showHw2 && (
        <section className="app-section" aria-labelledby="hw2-title">
          <h2 id="hw2-title">HW2 — GrandPiano88</h2>
          <GrandPiano88 />
        </section>
      )}

      {showHw3 && (
        <section className="app-section" aria-labelledby="hw3-title">
          <h2 id="hw3-title">HW3 — Krafton PUBG VN Arena</h2>
          <KraftonPubgVnArena />
        </section>
      )}

      <footer className="site-footer">
        <p>Nguyen Ha Linh • 24520963 • UIT - VNUHCM</p>
      </footer>
    </main>
  );
}
