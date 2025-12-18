const AttachmentGallery = ({ attachments = [], emptyMessage = null, className = '' }) => {
  const items = attachments.filter((attachment) => {
    const preview = attachment?.dataUrl || attachment?.objectURL
    return Boolean(preview)
  })

  if (!items.length) {
    return emptyMessage ? <p className="text-sm text-slate-500">{emptyMessage}</p> : null
  }

  return (
    <div className={`grid gap-3 sm:grid-cols-3 ${className}`}>
      {items.map((attachment) => {
        const previewSrc = attachment.dataUrl || attachment.objectURL
        return (
          <a
            key={attachment.id}
            href={previewSrc}
            target="_blank"
            rel="noreferrer"
            className="group block overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-300"
          >
            <img
              src={previewSrc}
              alt={attachment.fileName || 'Attachment'}
              className="h-24 w-full object-cover transition group-hover:scale-105"
            />
            <div className="border-t border-slate-100 px-2 py-1 text-xs text-slate-600">
              <p className="truncate">{attachment.fileName || 'Attachment'}</p>
            </div>
          </a>
        )
      })}
    </div>
  )
}

export default AttachmentGallery
