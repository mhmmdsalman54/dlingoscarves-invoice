import {
  bankInfo,
  calculateTotals,
  formatCurrentDate,
  formatCurrentDateTime,
  formatRupiah,
  terbilang
} from '../utils/docHelpers';

export default function InvoiceDocument({ mode, data }) {
  const isPembayaran = mode === 'pembayaran';
  const invNo = data.invoice_no || 'INV-000000';
  const cashier = data.cashier || 'Fatimah Az-Zahra';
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

  const showItemDiscountCol = totalItemDiscount > 0;
  const terbilangColSpan = showItemDiscountCol ? 4 : 3;

  return (
    <article id="printable-document" className="invoice-a4-paper">
      <div className="invoice-letterhead">
        <div className="brand-left">
          <img
            src="./logo.png"
            alt="Logo Dlingoscarves"
            className="brand-badge-img"
          />
          <div className="brand-meta">
            <h1 className="brand-title font-serif">Dlingoscarves</h1>
            <p className="brand-subtitle">Be a modest lovely Muslim</p>
            <p className="brand-contact">
              Jakarta Timur, Indonesia • WA: 0857-1825-1218 / 0812-1868-3502 •
              Email: dlingoscarves@gmail.com
            </p>
          </div>
        </div>
        <div className="doc-badge-right">
          <div className="doc-type-label">
            {isPembayaran ? 'INVOICE PEMBAYARAN' : 'INVOICE PELUNASAN'}
          </div>
          <div className="invoice-number font-mono">{invNo}</div>
          {isPembayaran ? (
            <div className="stamp-pending">MENUNGGU PEMBAYARAN</div>
          ) : (
            <div className="stamp-paid">LUNAS (PAID)</div>
          )}
        </div>
      </div>

      <div className="gold-emerald-separator" />

      <div className="invoice-meta-grid">
        <div className="meta-card">
          <span className="meta-label">DITUJUKAN KEPADA:</span>
          <div className="meta-client-name">
            {data.customer || 'Pelanggan Umum Butik'}
          </div>
          <div className="meta-client-role">
            {data.customerType || 'Pelanggan Retail'}
          </div>
          <div className="meta-row-item">
            <span>Catatan:</span>
            <span>{data.note || 'Transaksi Pembelian Butik'}</span>
          </div>
        </div>
        <div className="meta-card">
          <span className="meta-label">INFORMASI TRANSAKSI:</span>
          <div className="meta-row-item">
            <span>{isPembayaran ? 'Tanggal Invoice:' : 'Tanggal Faktur:'}</span>
            <strong>{data.date || formatCurrentDate()}</strong>
          </div>
          {isPembayaran && (
            <div className="meta-row-item">
              <span>Jatuh Tempo:</span>
              <strong className="due-date-value">
                {data.dueDate || '1x24 Jam setelah terbit'}
              </strong>
            </div>
          )}
          <div className="meta-row-item">
            <span>Metode Pembayaran:</span>
            <strong className="text-emerald">
              {data.paymentMethod ||
                (isPembayaran ? 'Transfer Bank Neo Commerce' : 'Tunai / Cash')}
            </strong>
          </div>
          <div className="meta-row-item">
            <span>{isPembayaran ? 'Kasir / Admin:' : 'Kasir Bertugas:'}</span>
            <span>{cashier}</span>
          </div>
        </div>
      </div>

      <div className="invoice-table-hint no-print">
        Geser tabel ke samping untuk melihat semua kolom &rarr;
      </div>
      <div className="invoice-table-scroll">
        <table className="invoice-table">
        <thead>
          <tr>
            <th className="col-no">No.</th>
            <th className="col-desc">Rincian Produk &amp; Bahan Hijab</th>
            <th className="col-qty">Jumlah</th>
            <th className="col-price">Harga Satuan</th>
            {showItemDiscountCol && <th className="col-disc">Diskon</th>}
            <th className="col-total">Total (Rp)</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, idx) => {
            const row = itemRows[idx];
            return (
              <tr key={idx}>
                <td className="cell-no">{idx + 1}</td>
                <td>
                  <strong className="item-title">
                    {item.name || 'Produk Hijab'}
                  </strong>
                  {item.variant && (
                    <span className="item-sub">
                      {' '}
                      • Varian: {item.variant}
                    </span>
                  )}
                </td>
                <td className="cell-qty">{row.qty} pcs</td>
                <td className="cell-price">{formatRupiah(row.price)}</td>
                {showItemDiscountCol && (
                  <td className="cell-disc">
                    {row.discountAmount > 0 ? (
                      <div className="disc-cell-stack">
                        <span>- {formatRupiah(row.discountAmount)}</span>
                        {row.discountType === 'percent' && (
                          <span className="disc-mini-tag">
                            {row.discountValue}%
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                )}
                <td className="cell-total">{formatRupiah(row.net)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={terbilangColSpan} className="terbilang-cell">
              <div className="terbilang-title">Terbilang:</div>
              <div className="terbilang-words">
                &ldquo;{terbilang(grandTotal)}&rdquo;
              </div>
              {totalDiscount > 0 && (
                <div className="savings-badge-invoice">
                  Total Hemat: <strong>{formatRupiah(totalDiscount)}</strong>
                </div>
              )}
            </td>
            <td colSpan={2} className="totals-summary-cell">
              <div className="summary-line">
                <span>Subtotal Produk:</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              {totalItemDiscount > 0 && (
                <div className="summary-line text-emerald">
                  <span>Diskon Produk (Item):</span>
                  <span>- {formatRupiah(totalItemDiscount)}</span>
                </div>
              )}
              {totalItemDiscount > 0 && totalOrderDiscount > 0 && (
                <div className="summary-line subtotal-mid-line">
                  <span>Subtotal Stlh Disc Item:</span>
                  <span>{formatRupiah(afterItemSubtotal)}</span>
                </div>
              )}
              {activeOrderDiscounts.map((disc, idx) => (
                <div key={disc.id || idx} className="summary-line text-emerald">
                  <span>
                    {disc.label}
                    {disc.type === 'percent' ? ` (${disc.value}%)` : ''}:
                  </span>
                  <span>- {formatRupiah(disc.amount)}</span>
                </div>
              ))}
              <div className="summary-line grand-total-line">
                <span>TOTAL BAYAR:</span>
                <strong className="grand-total-amount">
                  {formatRupiah(grandTotal)}
                </strong>
              </div>
              {hasCash && (
                <>
                  <div className="summary-line cash-line">
                    <span>Tunai Dibayar:</span>
                    <span>{formatRupiah(cashGivenNum)}</span>
                  </div>
                  <div className="summary-line text-emerald">
                    <span>Kembalian:</span>
                    <span>{formatRupiah(changeNum)}</span>
                  </div>
                </>
              )}
            </td>
          </tr>
        </tfoot>
        </table>
      </div>

      <div className="invoice-bottom-grid">
        <div className="terms-box">
          {isPembayaran ? (
            <>
              <div className="terms-title">Petunjuk Pembayaran:</div>
              <ul className="terms-list">
                <li>
                  Mohon lakukan pembayaran sesuai nominal total ke nomor Virtual
                  Account / rekening di bawah ini sebelum jatuh tempo.
                </li>
                <li>
                  Konfirmasi bukti transfer ke WhatsApp admin butik untuk
                  verifikasi dan penerbitan Invoice Pelunasan (cap LUNAS).
                </li>
                <li>Pesanan diproses setelah pembayaran diterima.</li>
              </ul>
              <div className="bank-box">
                <div className="bank-box-title">
                  Informasi Pembayaran / Virtual Account (VA)
                </div>
                <div className="bank-box-row">
                  <span>Bank</span>
                  <strong>: {bankInfo.bank}</strong>
                </div>
                <div className="bank-box-row">
                  <span>No. VA</span>
                  <strong className="font-mono">
                    : {bankInfo.accountNumber}
                  </strong>
                </div>
                <div className="bank-box-row">
                  <span>a.n.</span>
                  <strong>: {bankInfo.accountName}</strong>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="terms-title">Syarat &amp; Ketentuan Butik:</div>
              <ul className="terms-list">
                <li>
                  Barang yang sudah dibeli dapat ditukar maksimal 2x24 jam sejak
                  faktur diterbitkan jika terdapat cacat jahitan/kain.
                </li>
                <li>
                  Wajib menyertakan faktur resmi asli ini dan hangtag masih
                  utuh.
                </li>
                <li>
                  Produk diskon cuci gudang/promo khusus tidak dapat
                  dikembalikan.
                </li>
              </ul>
            </>
          )}
        </div>
        <div className="signature-box">
          <div className="signature-title">Hormat Kami,</div>
          <div className="signature-line">
            <strong>( {cashier} )</strong>
            <span>Kasir &amp; Staf Butik Dlingoscarves</span>
          </div>
        </div>
      </div>

      <div className="invoice-footer-security">
        <div className="security-meta">
          {isPembayaran
            ? `Invoice tagihan pembayaran resmi Dlingo Scarves • Belum lunas • Waktu: ${formatCurrentDateTime()}`
            : `Invoice pelunasan sah (LUNAS) Dlingo Scarves • Waktu: ${formatCurrentDateTime()}`}
        </div>
      </div>
    </article>
  );
}
