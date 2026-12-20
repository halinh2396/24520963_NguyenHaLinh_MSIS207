export default function Skeleton({ label = 'Đang tải nội dung...', ...props }) {
  return (
    <div
      className="skeleton-loader"
      aria-busy="true"
      aria-live="polite"
      {...props}
    >
      <div className="skeleton-bar skeleton-title" />
      <div className="skeleton-bar" />
      <div className="skeleton-bar skeleton-short" />
      <span className="sr-only">{label}</span>
    </div>
  )
}
