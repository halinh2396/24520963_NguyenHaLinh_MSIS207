import { createElement, renderToDOM } from '../core/vdom.js';
import { resetCursor, setRenderer, useState } from '../core/state.js';
import { setupEventDelegation } from '../core/events.js';
import {
  UIT_COURSE_RECORDS,
  filterRows,
  nextSortDirection,
  paginateRows,
  sortRows,
} from './dataGridLogic.js';

const COLUMNS = [
  { key: 'courseCode', label: 'Course' },
  { key: 'courseName', label: 'Course Name' },
  { key: 'labTitle', label: 'Lab Title' },
  { key: 'credits', label: 'Credits' },
  { key: 'score', label: 'Score' },
  { key: 'status', label: 'Status' },
  { key: 'semester', label: 'Semester' },
];

const PAGE_SIZE = 8;

/**
 * Convert internal sort direction to WAI-ARIA aria-sort value.
 *
 * @param {'asc' | 'desc' | 'none'} dir
 * @returns {'ascending' | 'descending' | 'none'}
 */
function toAriaSort(dir) {
  if (dir === 'asc') {
    return 'ascending';
  }
  if (dir === 'desc') {
    return 'descending';
  }
  return 'none';
}

/**
 * WCAG 2.2 AA Accessible DataGrid component using semantic table markup and keyboard navigation.
 */
export function DataGrid() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState('courseCode');
  const [sortDir, setSortDir] = useState('none');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeCell, setActiveCell] = useState({ row: 0, col: 0 });
  const [announcement, setAnnouncement] = useState('Data grid ready. 24 records loaded.');

  const filtered = filterRows(UIT_COURSE_RECORDS, query);
  const sorted = sortRows(filtered, sortKey, sortDir);
  const paged = paginateRows(sorted, page, PAGE_SIZE);

  const handleSearchInput = (event) => {
    const nextQuery = event.target.value;
    setQuery(nextQuery);
    setPage(1);
    setActiveCell({ row: 0, col: 0 });
    const count = filterRows(UIT_COURSE_RECORDS, nextQuery).length;
    setAnnouncement(`Filtered to ${count} matching records.`);
  };

  const handleSort = (columnKey, columnLabel) => {
    const nextDir = sortKey === columnKey ? nextSortDirection(sortDir) : 'asc';
    setSortKey(columnKey);
    setSortDir(nextDir);
    setPage(1);
    setActiveCell({ row: 0, col: 0 });
    setAnnouncement(`Sorted by ${columnLabel}, ${toAriaSort(nextDir)}.`);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setActiveCell({ row: 0, col: 0 });
    setAnnouncement(`Moved to page ${nextPage} of ${paged.totalPages}.`);
  };

  const selectSingleRow = (row) => {
    setSelectedIds([row.id]);
    setAnnouncement(`Selected ${row.courseCode}: ${row.labTitle}.`);
  };

  const toggleRowSelection = (row) => {
    const exists = selectedIds.includes(row.id);
    const nextSelected = exists
      ? selectedIds.filter((id) => id !== row.id)
      : [...selectedIds, row.id];
    setSelectedIds(nextSelected);
    setAnnouncement(
      `${exists ? 'Deselected' : 'Selected'} ${row.courseCode}: ${row.labTitle}. ${nextSelected.length} row(s) selected.`
    );
  };

  const handleCellKeyDown = (event, rowIndex, colIndex, row) => {
    const maxRow = paged.items.length - 1;
    const maxCol = COLUMNS.length - 1;
    let nextRow = rowIndex;
    let nextCol = colIndex;

    if (event.key === 'ArrowUp') {
      nextRow = Math.max(0, rowIndex - 1);
    } else if (event.key === 'ArrowDown') {
      nextRow = Math.min(maxRow, rowIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      nextCol = Math.max(0, colIndex - 1);
    } else if (event.key === 'ArrowRight') {
      nextCol = Math.min(maxCol, colIndex + 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      selectSingleRow(row);
      return;
    } else if (event.key === ' ') {
      event.preventDefault();
      toggleRowSelection(row);
      return;
    } else {
      return;
    }

    event.preventDefault();
    setActiveCell({ row: nextRow, col: nextCol });

    window.requestAnimationFrame(() => {
      const targetCell = document.querySelector(
        `[data-grid-cell="true"][data-row-index="${nextRow}"][data-col-index="${nextCol}"]`
      );
      if (targetCell) {
        targetCell.focus();
      }
    });
  };

  return createElement(
    'main',
    { className: 'datagrid-main', 'aria-labelledby': 'datagrid-title' },
    createElement(
      'header',
      { className: 'datagrid-header' },
      createElement('h1', { id: 'datagrid-title' }, 'UIT Course & Lab Progress Grid'),
      createElement(
        'p',
        { className: 'datagrid-subtitle' },
        'Student: Nguyen Ha Linh (24520963) — UIT VNUHCM'
      )
    ),
    createElement(
      'section',
      { className: 'datagrid-toolbar', 'aria-label': 'Grid Search and Status' },
      createElement('label', { for: 'grid-search-input', className: 'search-label' }, 'Search records'),
      createElement('input', {
        id: 'grid-search-input',
        type: 'search',
        className: 'search-input',
        value: query,
        placeholder: 'Filter by course, lab, or status...',
        'aria-label': 'Filter course and lab records',
        onInput: handleSearchInput,
      }),
      createElement(
        'p',
        { className: 'selection-summary' },
        `Selected: ${selectedIds.length} | Showing ${paged.items.length} of ${paged.totalItems} records`
      )
    ),
    createElement(
      'p',
      {
        className: 'sr-live-region',
        'aria-live': 'polite',
        'aria-atomic': 'true',
      },
      announcement
    ),
    createElement(
      'section',
      { className: 'datagrid-table-wrap', 'aria-label': 'Course Records Table' },
      createElement(
        'table',
        {
          className: 'datagrid-table',
          role: 'grid',
          'aria-label': 'UIT Student Course Progress',
          'aria-rowcount': String(paged.totalItems),
        },
        createElement(
          'thead',
          null,
          createElement(
            'tr',
            { role: 'row' },
            ...COLUMNS.map((col) => {
              const currentDir = sortKey === col.key ? sortDir : 'none';
              const ariaSortValue = toAriaSort(currentDir);
              const sortIndicator =
                currentDir === 'asc' ? ' (Asc)' : currentDir === 'desc' ? ' (Desc)' : '';

              return createElement(
                'th',
                {
                  key: `col-${col.key}`,
                  scope: 'col',
                  'aria-sort': ariaSortValue,
                },
                createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'sort-btn',
                    'aria-label': `Sort by ${col.label}, currently ${ariaSortValue}`,
                    onClick: () => handleSort(col.key, col.label),
                  },
                  `${col.label}${sortIndicator}`
                )
              );
            })
          )
        ),
        createElement(
          'tbody',
          null,
          paged.items.length === 0
            ? createElement(
                'tr',
                { role: 'row' },
                createElement(
                  'td',
                  { colSpan: String(COLUMNS.length), className: 'empty-cell' },
                  'No matching course records found.'
                )
              )
            : paged.items.map((row, rowIndex) => {
                const isSelected = selectedIds.includes(row.id);

                return createElement(
                  'tr',
                  {
                    key: row.id,
                    role: 'row',
                    'aria-selected': String(isSelected),
                    className: isSelected ? 'grid-row selected' : 'grid-row',
                  },
                  ...COLUMNS.map((col, colIndex) => {
                    const isActive =
                      activeCell.row === rowIndex && activeCell.col === colIndex;

                    return createElement(
                      'td',
                      {
                        key: `${row.id}-${col.key}`,
                        role: 'gridcell',
                        tabIndex: isActive ? '0' : '-1',
                        'data-grid-cell': 'true',
                        'data-row-index': String(rowIndex),
                        'data-col-index': String(colIndex),
                        onClick: () => {
                          setActiveCell({ row: rowIndex, col: colIndex });
                          toggleRowSelection(row);
                        },
                        onKeyDown: (event) =>
                          handleCellKeyDown(event, rowIndex, colIndex, row),
                      },
                      String(row[col.key])
                    );
                  })
                );
              })
        )
      )
    ),
    createElement(
      'nav',
      { className: 'datagrid-pagination', 'aria-label': 'Table Pagination' },
      createElement(
        'button',
        {
          type: 'button',
          className: 'page-btn',
          disabled: paged.page <= 1,
          'aria-label': 'Go to previous page',
          onClick: () => handlePageChange(paged.page - 1),
        },
        'Previous'
      ),
      createElement(
        'span',
        { className: 'page-indicator' },
        `Page ${paged.page} of ${paged.totalPages}`
      ),
      createElement(
        'button',
        {
          type: 'button',
          className: 'page-btn',
          disabled: paged.page >= paged.totalPages,
          'aria-label': 'Go to next page',
          onClick: () => handlePageChange(paged.page + 1),
        },
        'Next'
      )
    )
  );
}

/**
 * Mount the WCAG 2.2 AA DataGrid into a root container.
 *
 * @param {HTMLElement} rootContainer
 */
export function mountDataGrid(rootContainer) {
  if (!rootContainer) {
    return;
  }

  setupEventDelegation(rootContainer);

  const render = () => {
    const activeEl = document.activeElement;
    const focusedId = activeEl?.id || null;
    const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
    const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

    resetCursor();
    const tree = renderToDOM(createElement(DataGrid, null));
    rootContainer.replaceChildren(tree);

    if (focusedId) {
      const nextFocused = document.getElementById(focusedId);
      if (nextFocused) {
        nextFocused.focus();
        if (selStart !== null && selEnd !== null && typeof nextFocused.setSelectionRange === 'function') {
          nextFocused.setSelectionRange(selStart, selEnd);
        }
      }
    }
  };

  setRenderer(render);
  render();
}
