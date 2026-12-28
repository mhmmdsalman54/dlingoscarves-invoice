export default function Toolbar({
  title,
  activeRoute,
  onNavigate,
  showPaperToggle = false,
  paperSize = '80',
  onPaperSizeChange,
  editorVisible,
  onToggleEditor,
  onNewDocument,
  newDocumentLabel = '+ Invoice Baru',
  onDownloadPdf,
  downloadingPdf = false,
  onPrint,
  printLabel = 'Cetak'
}) {
  return (
    <header className="toolbar no-print">
      <div className="toolbar-left">
        <button
          type="button"
          className="nav-link"
          onClick={() => onNavigate('home')}
        >
          &larr; Menu
        </button>
        <span className="toolbar-title">{title}</span>
        {activeRoute !== 'pembayaran' && (
          <button
            type="button"
            className="nav-link"
            onClick={() => onNavigate('pembayaran')}
          >
            Invoice Pembayaran
          </button>
        )}
        {activeRoute !== 'pelunasan' && (
          <button
            type="button"
            className="nav-link"
            onClick={() => onNavigate('pelunasan')}
          >
            Invoice Pelunasan
          </button>
        )}
        {activeRoute !== 'struk' && (
          <button
            type="button"
            className="nav-link"
            onClick={() => onNavigate('struk')}
          >
            Struk Termal
          </button>
        )}
      </div>

      <div className="toolbar-actions">
        {showPaperToggle && (
          <div className="size-toggle" role="group" aria-label="Ukuran kertas struk">
            <button
              type="button"
              className={`size-btn ${paperSize === '58' ? 'active' : ''}`}
              onClick={() => onPaperSizeChange('58')}
            >
              58mm
            </button>
            <button
              type="button"
              className={`size-btn ${paperSize === '80' ? 'active' : ''}`}
              onClick={() => onPaperSizeChange('80')}
            >
              80mm
            </button>
          </div>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-desktop-only"
          onClick={onToggleEditor}
        >
          {editorVisible ? 'Sembunyikan Editor' : 'Tampilkan Editor'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onNewDocument}
        >
          {newDocumentLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onPrint}>
          {printLabel}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={downloadingPdf}
          onClick={onDownloadPdf}
        >
          {downloadingPdf ? 'Membuat PDF...' : 'Simpan PDF'}
        </button>
      </div>
    </header>
  );
}

