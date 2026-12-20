function makeEvidenceSvg(title, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="${accent}"/><rect x="24" y="24" width="592" height="352" rx="16" fill="#0f172a" fill-opacity="0.82"/><text x="48" y="190" fill="#f8fafc" font-family="sans-serif" font-size="26" font-weight="bold">${title}</text><text x="48" y="230" fill="#94a3b8" font-family="sans-serif" font-size="16">Curated by Nguyen Ha Linh (24520963)</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const galleryPhotos = [
  {
    id: 'ev-01',
    title: 'React Router v7 Lazy Route Graph',
    category: 'architecture',
    url: makeEvidenceSvg('Lazy Route Graph', '#1d4ed8'),
    alt: 'Sơ đồ phân tách chunk React.lazy và Suspense cho Lab 4 SPA',
    width: 640,
    height: 400,
    curatedBy: 'Nguyen Ha Linh (24520963)',
    capturedAt: '2026-12-20',
  },
  {
    id: 'ev-02',
    title: 'AbortController Network Trace',
    category: 'architecture',
    url: makeEvidenceSvg('AbortController Trace', '#0f766e'),
    alt: 'Biểu đồ hủy HTTP request khi chuyển kênh forum nhanh',
    width: 640,
    height: 400,
    curatedBy: 'Nguyen Ha Linh (24520963)',
    capturedAt: '2026-12-20',
  },
  {
    id: 'ev-03',
    title: 'Himass Fair-Play Replay Frame',
    category: 'tribunal',
    url: makeEvidenceSvg('Himass Replay Evidence', '#b91c1c'),
    alt: 'Khung hình kiểm chứng góc nhìn trận đấu của tuyển thủ Himass',
    width: 640,
    height: 400,
    curatedBy: 'Nguyen Ha Linh (24520963)',
    capturedAt: '2026-12-21',
  },
  {
    id: 'ev-04',
    title: 'TanVuu Comms Log Snapshot',
    category: 'tribunal',
    url: makeEvidenceSvg('TanVuu Comms Log', '#9333ea'),
    alt: 'Ảnh chụp nhật ký voice comms trọng tài của tuyển thủ TanVuu',
    width: 640,
    height: 400,
    curatedBy: 'Nguyen Ha Linh (24520963)',
    capturedAt: '2026-12-21',
  },
  {
    id: 'ev-05',
    title: 'UIT MSIS207 Lab Workspace',
    category: 'campus',
    url: makeEvidenceSvg('UIT MSIS207 Lab', '#0369a1'),
    alt: 'Không gian thực hành môn Phát triển ứng dụng web MSIS207 tại UIT',
    width: 640,
    height: 400,
    curatedBy: 'Nguyen Ha Linh (24520963)',
    capturedAt: '2026-12-21',
  },
]
