import { useEffect, useId, useRef, useState } from 'react';
import {
  ARENA_CRATES,
  claimCrateDrop,
  formatVnd,
  PUBG_VN_STANDINGS,
  VIP_PASS_HOLDER,
} from './arenaData.js';
import { usePubgAirdropTimer } from './usePubgAirdropTimer.js';
import styles from './KraftonPubgVnArena.module.css';

const DROP_WINDOW_MS = 180_000;

const SORT_OPTIONS = Object.freeze([
  { value: 'totalPts', label: 'Total Points' },
  { value: 'wwcdCount', label: 'WWCD (Chicken Dinners)' },
  { value: 'placementPts', label: 'Placement Pts' },
  { value: 'killPts', label: 'Kill Pts' },
]);

function getCrateStatus(crate, isDropped, expireTimer) {
  if (crate.remainingStock <= 0) return 'LOOTED_OUT';
  if (!isDropped) return 'WARMUP';
  if (expireTimer.isDropped) return 'EXPIRED';
  return 'AIRDROP_LIVE';
}

function CrateCard({ crate, isClaiming, onClaim }) {
  const dropTimer = usePubgAirdropTimer(crate.dropEpochMs);
  const expireTimer = usePubgAirdropTimer(crate.dropEpochMs + DROP_WINDOW_MS);
  const status = getCrateStatus(crate, dropTimer.isDropped, expireTimer);
  const canClaim = status === 'AIRDROP_LIVE' && !isClaiming;

  const timerLabel =
    status === 'WARMUP'
      ? `Drops in ${dropTimer.formatted}`
      : status === 'AIRDROP_LIVE'
        ? `Window closes in ${expireTimer.formatted}`
        : status === 'LOOTED_OUT'
          ? '00:00 (Sold Out)'
          : '00:00 (Drop Closed)';

  return (
    <article className={styles.crateCard}>
      <header className={styles.crateHeader}>
        <span className={styles.crateBadge}>{crate.badge}</span>
        <span className={`${styles.statusPill} ${styles[`status_${status}`]}`}>
          {status}
        </span>
      </header>

      <h3 className={styles.crateTitle}>{crate.title}</h3>

      <dl className={styles.crateMeta}>
        <div className={styles.metaRow}>
          <dt className={styles.metaDt}>Category</dt>
          <dd className={styles.metaDd}>{crate.category}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaDt}>Holder</dt>
          <dd className={styles.metaDd}>{crate.holder}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaDt}>Price</dt>
          <dd className={styles.metaDdPrice}>{formatVnd(crate.priceVnd)}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaDt}>Stock</dt>
          <dd className={styles.metaDd}>{crate.remainingStock} left</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaDt}>Airdrop Timer</dt>
          <dd className={styles.metaDdTimer}>{timerLabel}</dd>
        </div>
      </dl>

      <button
        type="button"
        className={styles.claimBtn}
        disabled={!canClaim}
        onClick={() => onClaim(crate.id)}
      >
        {isClaiming
          ? 'Claiming Drop...'
          : status === 'AIRDROP_LIVE'
            ? 'Claim Airdrop'
            : status === 'WARMUP'
              ? 'Standby (Warmup)'
              : status === 'LOOTED_OUT'
                ? 'Looted Out'
                : 'Expired'}
      </button>
    </article>
  );
}

export default function KraftonPubgVnArena() {
  const teamSearchId = useId();
  const sortById = useId();

  const [crates, setCrates] = useState(() =>
    ARENA_CRATES.map((item) => ({ ...item }))
  );
  const [inFlightClaimId, setInFlightClaimId] = useState(null);
  const [claimError, setClaimError] = useState(null);
  const [claimNotice, setClaimNotice] = useState(
    `VIP Pass Holder ready: ${VIP_PASS_HOLDER.label}`
  );

  const [teamQuery, setTeamQuery] = useState('');
  const [sortBy, setSortBy] = useState('totalPts');

  const claimAbortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (claimAbortRef.current) {
        claimAbortRef.current.abort();
        claimAbortRef.current = null;
      }
    };
  }, []);

  const handleClaim = async (crateId) => {
    if (inFlightClaimId !== null) return;

    const targetCrate = crates.find((item) => item.id === crateId);
    if (!targetCrate || targetCrate.remainingStock <= 0) return;

    if (claimAbortRef.current) {
      claimAbortRef.current.abort();
    }
    const controller = new AbortController();
    claimAbortRef.current = controller;

    setClaimError(null);
    setInFlightClaimId(crateId);

    // Optimistic stock deduction
    setCrates((prev) =>
      prev.map((item) =>
        item.id === crateId
          ? { ...item, remainingStock: Math.max(0, item.remainingStock - 1) }
          : item
      )
    );

    try {
      await claimCrateDrop(crateId, { signal: controller.signal });
      if (!controller.signal.aborted) {
        setClaimNotice(`Claimed "${targetCrate.title}" successfully!`);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;

      // Automatic optimistic rollback on 409 Conflict or network failure
      setCrates((prev) =>
        prev.map((item) =>
          item.id === crateId
            ? { ...item, remainingStock: item.remainingStock + 1 }
            : item
        )
      );

      setClaimError(
        `Rollback triggered for "${targetCrate.title}": ${err?.message || 'Claim failed'}`
      );
    } finally {
      if (claimAbortRef.current === controller) {
        claimAbortRef.current = null;
        setInFlightClaimId(null);
      }
    }
  };

  const handleResetDrops = () => {
    if (claimAbortRef.current) {
      claimAbortRef.current.abort();
      claimAbortRef.current = null;
    }
    const now = Date.now();
    setCrates(
      ARENA_CRATES.map((item, idx) => ({
        ...item,
        remainingStock: item.remainingStock,
        dropEpochMs: idx === 1 ? now : now + idx * 8_000,
      }))
    );
    setInFlightClaimId(null);
    setClaimError(null);
    setClaimNotice('Arena drops reset to fresh epoch schedule.');
  };

  // Derived leaderboard state computed directly during render (no useEffect)
  const normalizedQuery = teamQuery.trim().toLowerCase();
  const rankedStandings = PUBG_VN_STANDINGS.map((team) => ({
    ...team,
    totalPts: team.placementPts + team.killPts,
  }))
    .filter((team) =>
      normalizedQuery === ''
        ? true
        : team.teamName.toLowerCase().includes(normalizedQuery) ||
          team.tag.toLowerCase().includes(normalizedQuery)
    )
    .toSorted((a, b) => b[sortBy] - a[sortBy] || b.totalPts - a.totalPts);

  return (
    <section className={styles.arena} aria-labelledby="arena-heading">
      <header className={styles.header}>
        <h2 id="arena-heading" className={styles.title}>
          KRAFTON PUBG VN Arena • PVS Grand Finals
        </h2>
        <p className={styles.subtitle}>
          VIP Pass Holder: <strong>{VIP_PASS_HOLDER.label}</strong> • UIT - VNUHCM
        </p>
      </header>

      <section className={styles.dropsSection} aria-labelledby="drops-heading">
        <header className={styles.sectionHeader}>
          <h3 id="drops-heading" className={styles.sectionTitle}>
            Live Airdrop Crates &amp; VIP Tickets
          </h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleResetDrops}
          >
            Reset Drops
          </button>
        </header>

        {claimError && (
          <section className={styles.alertBanner} role="alert">
            <strong>Claim Conflict (409 Rollback):</strong> {claimError}
          </section>
        )}

        <output className={styles.noticeBar} role="status" aria-live="polite">
          {claimNotice}
        </output>

        <section className={styles.crateGrid} aria-label="Available airdrop crates">
          {crates.map((crate) => (
            <CrateCard
              key={crate.id}
              crate={crate}
              isClaiming={inFlightClaimId === crate.id}
              onClaim={handleClaim}
            />
          ))}
        </section>
      </section>

      <section className={styles.leaderboardSection} aria-labelledby="leaderboard-heading">
        <header className={styles.sectionHeader}>
          <h3 id="leaderboard-heading" className={styles.sectionTitle}>
            PVS Vietnam Leaderboard
          </h3>
        </header>

        <section className={styles.filterBar} aria-label="Leaderboard filters">
          <article className={styles.filterField}>
            <label htmlFor={teamSearchId} className={styles.filterLabel}>
              Search Squad
            </label>
            <input
              id={teamSearchId}
              type="search"
              value={teamQuery}
              onChange={(e) => setTeamQuery(e.target.value)}
              placeholder="e.g. Expendables, CES..."
              className={styles.input}
            />
          </article>

          <article className={styles.filterField}>
            <label htmlFor={sortById} className={styles.filterLabel}>
              Sort By
            </label>
            <select
              id={sortById}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.select}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </article>
        </section>

        <output className={styles.leaderboardCount} role="status" aria-live="polite">
          Showing {rankedStandings.length} of {PUBG_VN_STANDINGS.length} squads
        </output>

        <section className={styles.tableWrap} aria-label="Squad standings table">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Squad</th>
                <th scope="col">WWCD</th>
                <th scope="col">Place</th>
                <th scope="col">Kills</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {rankedStandings.map((team, idx) => (
                <tr key={team.id}>
                  <td className={styles.rankCell}>{idx + 1}</td>
                  <td className={styles.teamCell}>
                    <strong>{team.teamName}</strong>
                    <span className={styles.teamTag}>{team.tag}</span>
                  </td>
                  <td>{team.wwcdCount}</td>
                  <td>{team.placementPts}</td>
                  <td>{team.killPts}</td>
                  <td className={styles.totalCell}>{team.totalPts}</td>
                </tr>
              ))}
              {rankedStandings.length === 0 && (
                <tr>
                  <td colSpan={6} className={styles.emptyCell}>
                    No squads match &ldquo;{teamQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </section>
    </section>
  );
}
