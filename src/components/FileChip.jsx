export default function FileChip({ file, onRemove }) {
  return (
    <div
      className="flex items-center gap-2 max-w-[240px] rounded-xl border border-border bg-bg-primary p-1.5 pr-2 text-left"
      title={file.note || file.name}
    >
      {file.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={file.thumb} alt="" className="w-9 h-9 rounded-lg object-cover" />
      ) : (
        <span aria-hidden="true" className="w-9 h-9 rounded-lg bg-action-bg flex items-center justify-center">
          {file.kind === "zip" ? "🗜️" : "📄"}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-xs text-text-primary">{file.name}</span>
        {file.note && <span className="block truncate text-[11px] text-text-tertiary">{file.note}</span>}
      </span>
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${file.name}`} className="text-text-tertiary hover:text-text-primary text-xs">
          ✕
        </button>
      )}
    </div>
  );
}
