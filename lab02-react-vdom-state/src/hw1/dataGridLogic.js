export const UIT_COURSE_RECORDS = [
  { id: 'uit-rec-01', studentId: '24520963', courseCode: 'MSIS207', courseName: 'Web Application Development', labTitle: 'Lab 01: Semantic HTML & CSS Grid', credits: 4, score: 9.5, status: 'Completed', semester: '2026-1' },
  { id: 'uit-rec-02', studentId: '24520963', courseCode: 'MSIS207', courseName: 'Web Application Development', labTitle: 'Lab 02: Virtual DOM & State Engine', credits: 4, score: 9.2, status: 'In Progress', semester: '2026-1' },
  { id: 'uit-rec-03', studentId: '24520963', courseCode: 'MSIS207', courseName: 'Web Application Development', labTitle: 'Lab 03: Routing & Async Fetch', credits: 4, score: 0, status: 'Pending', semester: '2026-1' },
  { id: 'uit-rec-04', studentId: '24520963', courseCode: 'MSIS207', courseName: 'Web Application Development', labTitle: 'Lab 04: Multi-Route SPA', credits: 4, score: 0, status: 'Pending', semester: '2026-1' },
  { id: 'uit-rec-05', studentId: '24520963', courseCode: 'SE104', courseName: 'Software Engineering', labTitle: 'Lab 01: SRS & Use Case Modeling', credits: 4, score: 8.8, status: 'Completed', semester: '2026-1' },
  { id: 'uit-rec-06', studentId: '24520963', courseCode: 'SE104', courseName: 'Software Engineering', labTitle: 'Lab 02: Domain Class Diagram', credits: 4, score: 9.0, status: 'Completed', semester: '2026-1' },
  { id: 'uit-rec-07', studentId: '24520963', courseCode: 'SE104', courseName: 'Software Engineering', labTitle: 'Lab 03: Sequence & State Charts', credits: 4, score: 8.5, status: 'In Progress', semester: '2026-1' },
  { id: 'uit-rec-08', studentId: '24520963', courseCode: 'CS114', courseName: 'Machine Learning', labTitle: 'Lab 01: Linear Regression Baseline', credits: 4, score: 9.1, status: 'Completed', semester: '2026-1' },
  { id: 'uit-rec-09', studentId: '24520963', courseCode: 'CS114', courseName: 'Machine Learning', labTitle: 'Lab 02: Logistic Classification', credits: 4, score: 8.7, status: 'Completed', semester: '2026-1' },
  { id: 'uit-rec-10', studentId: '24520963', courseCode: 'CS114', courseName: 'Machine Learning', labTitle: 'Lab 03: K-Means & PCA', credits: 4, score: 0, status: 'Pending', semester: '2026-1' },
  { id: 'uit-rec-11', studentId: '24520963', courseCode: 'IT004', courseName: 'Database Systems', labTitle: 'Lab 01: ER Diagram & Normalization', credits: 4, score: 9.4, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-12', studentId: '24520963', courseCode: 'IT004', courseName: 'Database Systems', labTitle: 'Lab 02: SQL Joins & Indexing', credits: 4, score: 9.0, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-13', studentId: '24520963', courseCode: 'IT004', courseName: 'Database Systems', labTitle: 'Lab 03: Transactions & Locks', credits: 4, score: 8.9, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-14', studentId: '24520963', courseCode: 'NT106', courseName: 'Network Programming', labTitle: 'Lab 01: TCP Socket Echo Server', credits: 3, score: 8.6, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-15', studentId: '24520963', courseCode: 'NT106', courseName: 'Network Programming', labTitle: 'Lab 02: Multi-Client Chat', credits: 3, score: 9.3, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-16', studentId: '24520963', courseCode: 'NT106', courseName: 'Network Programming', labTitle: 'Lab 03: UDP Broadcast Discovery', credits: 3, score: 8.4, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-17', studentId: '24520963', courseCode: 'IS201', courseName: 'Information Systems Analysis', labTitle: 'Lab 01: Business Process BPMN', credits: 4, score: 9.1, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-18', studentId: '24520963', courseCode: 'IS201', courseName: 'Information Systems Analysis', labTitle: 'Lab 02: Data Flow Diagrams', credits: 4, score: 8.8, status: 'Completed', semester: '2025-2' },
  { id: 'uit-rec-19', studentId: '24520963', courseCode: 'IT007', courseName: 'Operating Systems', labTitle: 'Lab 01: Process Scheduling', credits: 4, score: 8.2, status: 'Completed', semester: '2025-1' },
  { id: 'uit-rec-20', studentId: '24520963', courseCode: 'IT007', courseName: 'Operating Systems', labTitle: 'Lab 02: Mutex & Semaphores', credits: 4, score: 9.0, status: 'Completed', semester: '2025-1' },
  { id: 'uit-rec-21', studentId: '24520963', courseCode: 'IT003', courseName: 'Data Structures & Algorithms', labTitle: 'Lab 01: Linked Lists & Stacks', credits: 4, score: 9.6, status: 'Completed', semester: '2025-1' },
  { id: 'uit-rec-22', studentId: '24520963', courseCode: 'IT003', courseName: 'Data Structures & Algorithms', labTitle: 'Lab 02: Binary Search Trees', credits: 4, score: 9.3, status: 'Completed', semester: '2025-1' },
  { id: 'uit-rec-23', studentId: '24520963', courseCode: 'IT003', courseName: 'Data Structures & Algorithms', labTitle: 'Lab 03: Graph Traversal & Dijkstra', credits: 4, score: 9.1, status: 'Completed', semester: '2025-1' },
  { id: 'uit-rec-24', studentId: '24520963', courseCode: 'SS004', courseName: 'Professional Skills', labTitle: 'Lab 01: Technical Presentation', credits: 2, score: 9.4, status: 'Completed', semester: '2025-1' },
];

const SEARCHABLE_FIELDS = ['id', 'courseCode', 'courseName', 'labTitle', 'status', 'semester'];

/**
 * Filter rows by a case-insensitive search query across text fields.
 *
 * @template T
 * @param {T[]} rows
 * @param {string} query
 * @returns {T[]}
 */
export function filterRows(rows, query) {
  const normalized = String(query ?? '').trim().toLowerCase();
  if (!normalized) {
    return [...rows];
  }

  return rows.filter((row) =>
    SEARCHABLE_FIELDS.some((field) =>
      String(row[field] ?? '').toLowerCase().includes(normalized)
    )
  );
}

/**
 * Cycle sort direction: none -> asc -> desc -> none.
 *
 * @param {'asc' | 'desc' | 'none'} currentDirection
 * @returns {'asc' | 'desc' | 'none'}
 */
export function nextSortDirection(currentDirection) {
  if (currentDirection === 'none') {
    return 'asc';
  }
  if (currentDirection === 'asc') {
    return 'desc';
  }
  return 'none';
}

/**
 * Sort rows by a column key and direction ('asc' | 'desc' | 'none').
 *
 * @template T
 * @param {T[]} rows
 * @param {string | null} sortKey
 * @param {'asc' | 'desc' | 'none'} sortDirection
 * @returns {T[]}
 */
export function sortRows(rows, sortKey, sortDirection = 'none') {
  if (!sortKey || sortDirection === 'none') {
    return [...rows];
  }

  const multiplier = sortDirection === 'desc' ? -1 : 1;

  return [...rows].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];

    if (typeof valA === 'number' && typeof valB === 'number') {
      if (valA !== valB) {
        return (valA - valB) * multiplier;
      }
      return String(a.id).localeCompare(String(b.id));
    }

    const strCompare = String(valA ?? '').localeCompare(String(valB ?? ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    });

    if (strCompare !== 0) {
      return strCompare * multiplier;
    }

    return String(a.id).localeCompare(String(b.id));
  });
}

/**
 * Paginate an array of rows with safe bounds clamping.
 *
 * @template T
 * @param {T[]} rows
 * @param {number} page
 * @param {number} pageSize
 * @returns {{ items: T[], page: number, pageSize: number, totalItems: number, totalPages: number }}
 */
export function paginateRows(rows, page = 1, pageSize = 8) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(totalPages, Math.max(1, Math.floor(page)));

  const startIndex = (safePage - 1) * safePageSize;
  const items = rows.slice(startIndex, startIndex + safePageSize);

  return {
    items,
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}
