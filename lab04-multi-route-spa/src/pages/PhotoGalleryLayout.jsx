import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { galleryPhotos } from '../data/galleryPhotos.js'

const CATEGORIES = ['all', 'architecture', 'tribunal', 'campus']

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const dialogRef = useRef(null)

  const activeCategory = searchParams.get('category') || 'all'
  const selectedPhotoId = searchParams.get('photoId')

  const filteredPhotos =
    activeCategory === 'all'
      ? galleryPhotos
      : galleryPhotos.filter((photo) => photo.category === activeCategory)

  const selectedPhoto = selectedPhotoId
    ? galleryPhotos.find((photo) => photo.id === selectedPhotoId) || null
    : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (selectedPhoto && !dialog.open) {
      dialog.showModal()
    } else if (!selectedPhoto && dialog.open) {
      dialog.close()
    }
  }, [selectedPhoto])

  function handleCategoryChange(category) {
    const next = new URLSearchParams(searchParams)
    if (category === 'all') {
      next.delete('category')
    } else {
      next.set('category', category)
    }
    setSearchParams(next)
  }

  function handleOpenPhoto(photoId) {
    const next = new URLSearchParams(searchParams)
    next.set('photoId', photoId)
    setSearchParams(next)
  }

  function handleCloseModal() {
    const next = new URLSearchParams(searchParams)
    next.delete('photoId')
    setSearchParams(next)
  }

  return (
    <section className="gallery-page" aria-label="Photo and Evidence Gallery">
      <header className="gallery-header">
        <div>
          <h2>HW1 — Photo &amp; Evidence Gallery</h2>
          <p className="muted-text">
            Bộ sưu tập chứng cứ số — Curated by Nguyen Ha Linh (24520963)
          </p>
        </div>

        <div className="gallery-filters" role="group" aria-label="Lọc danh mục">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              className={
                activeCategory === category ? 'nav-pill active' : 'nav-pill'
              }
              onClick={() => handleCategoryChange(category)}
            >
              {category === 'all' ? 'Tất cả' : category}
            </button>
          ))}
        </div>
      </header>

      <div className="gallery-grid">
        {filteredPhotos.map((photo) => (
          <article key={photo.id} className="gallery-card">
            <img
              src={photo.url}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="gallery-thumb"
            />
            <div className="gallery-card-body">
              <span className="team-badge">{photo.category}</span>
              <h3>{photo.title}</h3>
              <p className="muted-text">
                {photo.curatedBy} · {photo.capturedAt}
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleOpenPhoto(photo.id)}
              >
                Xem chi tiết {photo.title}
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="gallery-dialog"
        aria-labelledby="dialog-photo-title"
        onCancel={(event) => {
          event.preventDefault()
          handleCloseModal()
        }}
      >
        {selectedPhoto && (
          <div className="dialog-content">
            <header className="dialog-header">
              <h3 id="dialog-photo-title">{selectedPhoto.title}</h3>
              <button
                type="button"
                className="btn-icon-close"
                aria-label="Đóng hộp thoại"
                onClick={handleCloseModal}
              >
                ✕
              </button>
            </header>
            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.alt}
              width={selectedPhoto.width}
              height={selectedPhoto.height}
              className="dialog-image"
            />
            <dl className="person-dl">
              <dt>Danh mục</dt>
              <dd>{selectedPhoto.category}</dd>
              <dt>Người kiểm duyệt</dt>
              <dd>{selectedPhoto.curatedBy}</dd>
              <dt>Ngày ghi nhận</dt>
              <dd>{selectedPhoto.capturedAt}</dd>
            </dl>
          </div>
        )}
      </dialog>
    </section>
  )
}
