import { useId, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Filter, Search } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider';
import { EvidenceCard } from './EvidenceCard';
import '../styles/EvidenceGrid.css';

/**
 * Exercise 0.2: Zero-Effect Derived Pagination & CSS @container Queries.
 * Calculates filtered list, totalPages, and visibleItems purely during render
 * using useMemo — zero secondary useEffect hooks.
 */
export function EvidenceGrid({ onEndorseReel }) {
  const { evidenceList, filterTag, searchQuery, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();
  const searchId = useId();

  // Pure derived filtering (zero useEffect)
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evidenceList.filter((item) => {
      const matchesTag = !filterTag || item.tag === filterTag;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.stage.toLowerCase().includes(q) ||
        item.player.toLowerCase().includes(q);
      return matchesTag && matchesQuery;
    });
  }, [evidenceList, filterTag, searchQuery]);

  // Pure derived pagination (zero useEffect)
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const visibleItems = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filtered.slice(startIdx, startIdx + pageSize);
  }, [filtered, safePage, pageSize]);

  const handleWatchPov = () => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: 'reels' });
  };

  return (
    <section className="evidence-container" aria-label="Evidence Telemetry Archive">
      <div className="evidence-toolbar">
        <div className="search-field">
          <label htmlFor={searchId} className="sr-only">
            Search evidence clips
          </label>
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(e) =>
              dispatch({ type: 'SET_SEARCH_QUERY', payload: e.target.value })
            }
            placeholder="Search player, map, or stage..."
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by player">
          <Filter size={16} aria-hidden="true" />
          {['', 'Himass', 'TanVuu'].map((tag) => (
            <button
              key={tag || 'all'}
              type="button"
              className={`pill-btn touch-target ${filterTag === tag ? 'active' : ''}`}
              aria-pressed={filterTag === tag}
              onClick={() => dispatch({ type: 'SET_FILTER_TAG', payload: tag })}
            >
              {tag || 'All Players'}
            </button>
          ))}
        </div>
      </div>

      <p className="derived-status" aria-live="polite">
        Showing <strong>{visibleItems.length}</strong> of{' '}
        <strong>{filtered.length}</strong> verified clips (Page {safePage} / {totalPages}) ·
        Zero-Effect Derived State
      </p>

      {visibleItems.length === 0 ? (
        <div className="empty-state" role="status">
          No telemetry clips match your current filter.
        </div>
      ) : (
        <div className="evidence-grid">
          {visibleItems.map((item) => (
            <EvidenceCard
              key={item._id}
              data={item}
              onSelectReel={handleWatchPov}
              onEndorse={onEndorseReel}
            />
          ))}
        </div>
      )}

      <nav className="pagination-bar" aria-label="Evidence pagination">
        <button
          type="button"
          className="page-btn touch-target"
          disabled={safePage <= 1}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage - 1 })}
          aria-label="Previous page"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Prev</span>
        </button>

        <span className="page-indicator">
          Page {safePage} of {totalPages}
        </span>

        <button
          type="button"
          className="page-btn touch-target"
          disabled={safePage >= totalPages}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage + 1 })}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>
    </section>
  );
}
