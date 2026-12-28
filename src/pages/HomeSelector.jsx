import { formatCurrentDate, peekNextInvoiceNumber } from '../utils/docHelpers';

function PaymentIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="2.5" />
      <path d="M2 10h20" />
      <path d="M6 15h4" />
    </svg>
  );
}

function PaidIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function ReceiptIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2-3-2z" />
      <path d="M8 8h8" />
      <path d="M8 12h8" />
      <path d="M8 16h5" />
    </svg>
  );
}

const DOCUMENT_OPTIONS = [
  {
    route: 'pembayaran',
    theme: 'amber',
    badge: 'MENUNGGU PEMBAYARAN',
    title: 'Invoice Pembayaran',
    description:
      'Tagihan resmi untuk pesanan yang belum lunas, lengkap dengan batas waktu bayar dan Virtual Account Bank Neo Commerce.',
    features: ['VA Neo Commerce', 'Jatuh Tempo', 'PDF A4 Bersih'],
    cta: 'Buat Invoice Pembayaran',
    Icon: PaymentIcon
  },
  {
    route: 'pelunasan',
    theme: 'emerald',
    badge: 'LUNAS (PAID)',
    title: 'Invoice Pelunasan',
    description:
      'Bukti pembayaran sah dengan cap LUNAS resmi tanpa nomor Virtual Account, siap dikirim sebagai PDF ke pelanggan.',
    features: ['Cap LUNAS', 'Multi-Diskon', 'PDF A4 Bersih'],
    cta: 'Buat Invoice Pelunasan',
    Icon: PaidIcon
  },
  {
    route: 'struk',
    theme: 'slate',
    badge: '58MM / 80MM',
    title: 'Struk Kasir Termal',
    description:
      'Nota ringkas siap cetak untuk printer thermal kasir dengan pilihan ukuran kertas 58mm atau 80mm.',
    features: ['58mm & 80mm', 'Diskon Item', 'Tanpa VA'],
    cta: 'Buat Struk Termal',
    Icon: ReceiptIcon
  }
];

export default function HomeSelector({ onNavigate }) {
  const today = formatCurrentDate();
  const nextNumbers = {
    pembayaran: peekNextInvoiceNumber('pembayaran').number,
    pelunasan: peekNextInvoiceNumber('pelunasan').number,
    struk: peekNextInvoiceNumber('struk').number
  };

  return (
    <div className="portal-page">
      {/* Top Navigation / Brand Header */}
      <header className="portal-topbar">
        <div className="portal-topbar-inner">
          <div className="portal-brand">
            <img src="./logo.png" alt="Logo Dlingoscarves" />
            <div>
              <span className="portal-brand-name font-serif">Dlingoscarves</span>
              <span className="portal-brand-sub">
                Be a modest lovely Muslim
              </span>
            </div>
          </div>

          <div className="portal-topbar-meta">
            <span className="portal-meta-pill">{today}</span>
            <span className="portal-meta-location">Jakarta Timur, Indonesia</span>
          </div>
        </div>
        <div className="portal-accent-line" />
      </header>

      {/* Main Content */}
      <main className="portal-main">
        <section className="portal-hero">
          <span className="portal-eyebrow">Sistem Dokumen &amp; Kasir</span>
          <h1 className="portal-title font-serif">
            Kelola Invoice &amp; Struk Pelanggan
          </h1>
          <p className="portal-lead">
            Pilih template dokumen di bawah untuk mencatat pesanan, menambahkan
            diskon bertingkat, dan mengunduh PDF bersih siap kirim.
          </p>
        </section>

        {/* Document Selection Cards */}
        <section className="portal-grid" aria-label="Pilihan dokumen">
          {DOCUMENT_OPTIONS.map((option) => {
            const { Icon } = option;
            return (
              <button
                key={option.route}
                type="button"
                className={`portal-card portal-card-${option.theme}`}
                onClick={() => onNavigate(option.route)}
              >
                <div className="portal-card-head">
                  <div className="portal-icon-box">
                    <Icon />
                  </div>
                  <span className="portal-badge">{option.badge}</span>
                </div>

                <div className="portal-card-body">
                  <h2>{option.title}</h2>
                  <p>{option.description}</p>
                </div>

                <div className="portal-next-seq">
                  <span>Nomor berikutnya</span>
                  <strong className="font-mono">
                    {nextNumbers[option.route]}
                  </strong>
                </div>

                <div className="portal-feature-list">
                  {option.features.map((feat) => (
                    <span key={feat} className="portal-feature-pill">
                      {feat}
                    </span>
                  ))}
                </div>

                <div className="portal-card-cta">
                  <span>{option.cta}</span>
                  <span className="portal-cta-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Compact Capability Strip */}
        <section className="portal-info-bar" aria-label="Fitur utama">
          <div className="portal-info-item">
            <strong>Penomoran Otomatis</strong>
            <span>Nomor dokumen berlanjut otomatis setiap hari</span>
          </div>
          <div className="portal-info-divider" />
          <div className="portal-info-item">
            <strong>Multi-Diskon Fleksibel</strong>
            <span>Diskon item, member, reseller, voucher, &amp; custom</span>
          </div>
          <div className="portal-info-divider" />
          <div className="portal-info-item">
            <strong>PDF Siap Kirim</strong>
            <span>Unduh langsung tanpa header/footer browser</span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="portal-footer">
        <div className="portal-footer-inner">
          <span>
            <strong>Dlingoscarves</strong> • Jakarta Timur, Indonesia
          </span>
          <span>
            WA: 0857-1825-1218 / 0812-1868-3502 • dlingoscarves@gmail.com
          </span>
        </div>
      </footer>
    </div>
  );
}
