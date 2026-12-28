import {
  calculateTotals,
  formatCurrentDateTime,
  formatRupiah
} from '../utils/docHelpers';

export default function ThermalReceipt({ data, paperSize }) {
  const invNo = data.invoice_no || 'INV-000000';
  const {
    itemRows,
    subtotal,
    totalItemDiscount,
    afterItemSubtotal,
    activeOrderDiscounts,
    totalOrderDiscount,
    totalDiscount,
    grandTotal,
    hasCash,
    cashGivenNum,
    changeNum
  } = calculateTotals(data);

  return (
    <article
      id="printable-document"
      className={`thermal-receipt-paper ${paperSize === '58' ? 'size-58' : ''}`}
    >
      <div className="thermal-header">
        <img
          src="./logo.png"
          alt="Logo Dlingoscarves"
          className="thermal-logo"
        />
        <h2 className="thermal-store-name font-serif">DLINGOSCARVES</h2>
        <p className="thermal-store-sub">Be a modest lovely Muslim</p>
        <p className="thermal-store-address">
          Jakarta Timur, Indonesia
          <br />
          WA: 0857-1825-1218 / 0812-1868-3502
          <br />
          dlingoscarves@gmail.com
        </p>
      </div>

      <div className="thermal-divider-dashed" />

      <div className="thermal-meta">
        <div className="meta-row">
          <span>No. Nota:</span>
          <strong className="font-mono">{invNo}</strong>
        </div>
        <div className="meta-row">
          <span>Waktu:</span>
          <span>{data.date || formatCurrentDateTime()}</span>
        </div>
        <div className="meta-row">
          <span>Pelanggan:</span>
          <span>
            {data.customer || 'Pelanggan Umum Butik'} (
            {data.customerType || 'Pelanggan Retail'})
          </span>
        </div>
        <div className="meta-row">
          <span>Kasir:</span>
          <span>{data.cashier || 'Fatimah Az-Zahra'}</span>
        </div>
        <div className="meta-row">
          <span>Metode:</span>
          <span>{data.paymentMethod || 'Tunai / Cash'}</span>
        </div>
      </div>

      <div className="thermal-divider-dashed" />

      <div className="thermal-items">
        <div className="thermal-item-header">
          <span>PRODUK HIJAB</span>
          <span>TOTAL</span>
        </div>
        <div className="thermal-items-list">
          {data.items.map((item, idx) => {
            const row = itemRows[idx];
            return (
              <div key={idx} className="thermal-item-block">
                <div className="thermal-item-row">
                  <div className="thermal-item-name">
                    <div>
                      <strong>{item.name || 'Produk Hijab'}</strong>
                      {item.variant && (
                        <span className="text-muted"> ({item.variant})</span>
                      )}
                    </div>
                    <div className="item-math">
                      {row.qty} pcs × {formatRupiah(row.price)}
                    </div>
                  </div>
                  <div className="thermal-item-subtotal">
                    {formatRupiah(row.gross)}
                  </div>
                </div>
                {row.discountAmount > 0 && (
                  <div className="thermal-item-discount-row">
                    <span>
                      Disc
                      {row.discountType === 'percent'
                        ? ` (${row.discountValue}%)`
                        : ''}
                    </span>
                    <span>- {formatRupiah(row.discountAmount)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="thermal-divider-dashed" />

      <div className="thermal-totals">
        <div className="thermal-summary-row">
          <span>Subtotal:</span>
          <span>{formatRupiah(subtotal)}</span>
        </div>
        {totalItemDiscount > 0 && (
          <div className="thermal-summary-row text-emerald">
            <span>Diskon Item:</span>
            <span>- {formatRupiah(totalItemDiscount)}</span>
          </div>
        )}
        {totalItemDiscount > 0 && totalOrderDiscount > 0 && (
          <div className="thermal-summary-row thermal-subtotal-mid">
            <span>Stlh Disc Item:</span>
            <span>{formatRupiah(afterItemSubtotal)}</span>
          </div>
        )}
        {activeOrderDiscounts.map((disc, idx) => (
          <div key={disc.id || idx} className="thermal-summary-row text-emerald">
            <span>
              {disc.label}
              {disc.type === 'percent' ? ` (${disc.value}%)` : ''}:
            </span>
            <span>- {formatRupiah(disc.amount)}</span>
          </div>
        ))}
        <div className="thermal-summary-row grand-total-thermal">
          <span>TOTAL:</span>
          <strong>{formatRupiah(grandTotal)}</strong>
        </div>
        {totalDiscount > 0 && (
          <div className="thermal-savings-row">
            <span>Anda Hemat:</span>
            <strong>{formatRupiah(totalDiscount)}</strong>
          </div>
        )}
        {hasCash && (
          <>
            <div className="thermal-summary-row">
              <span>Tunai Diterima:</span>
              <span>{formatRupiah(cashGivenNum)}</span>
            </div>
            <div className="thermal-summary-row text-emerald">
              <span>Kembalian:</span>
              <strong>{formatRupiah(changeNum)}</strong>
            </div>
          </>
        )}
        <div className="thermal-summary-row status-badge-row">
          <span>Status:</span>
          <span className="status-pill">LUNAS (PAID)</span>
        </div>
      </div>

      <div className="thermal-divider-dashed" />

      <div className="thermal-footer">
        <div className="barcode-sim">||| | |||| || ||| | ||||| |||</div>
        <p className="thermal-syukron">Syukron Katsiran</p>
        <p>Terima kasih telah berbelanja di Dlingoscarves Butik.</p>
        <p className="thermal-retur-note">
          *Tukar barang maks 2x24 jam dengan membawa nota resmi ini.
        </p>
      </div>
    </article>
  );
}
