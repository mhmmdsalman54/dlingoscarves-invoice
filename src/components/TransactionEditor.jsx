import { useState } from 'react';
import {
  CUSTOM_DISCOUNT_OPTION,
  CUSTOMER_TYPES,
  DISCOUNT_PRESETS,
  PAYMENT_METHODS,
  calculateTotals,
  formatRupiah
} from '../utils/docHelpers';

export default function TransactionEditor({
  data,
  onChange,
  heading = 'Data Faktur',
  invoiceLabel = 'No. Faktur',
  dateLabel = 'Tanggal',
  customerLabel = 'Nama Pelanggan',
  cashierLabel = 'Kasir Bertugas',
  cashLabel = 'Tunai Dibayar (Rp)',
  itemsHeading = 'Daftar Item',
  showDueDate = false,
  showNote = true
}) {
  const [manualInvoiceNo, setManualInvoiceNo] = useState(false);
  const totals = calculateTotals(data);
  const discounts = Array.isArray(data.discounts) ? data.discounts : [];

  function updateField(field, value) {
    onChange({ ...data, [field]: value });
  }

  function addDiscount(presetLabel = 'Diskon Member') {
    const isCustom = presetLabel === CUSTOM_DISCOUNT_OPTION;
    const next = [
      ...discounts,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        preset: isCustom ? CUSTOM_DISCOUNT_OPTION : presetLabel,
        label: isCustom ? 'Potongan Khusus' : presetLabel,
        type: 'rp',
        value: 0
      }
    ];
    onChange({ ...data, discounts: next });
  }

  function updateDiscount(index, patch) {
    const next = discounts.map((disc, idx) =>
      idx === index ? { ...disc, ...patch } : disc
    );
    onChange({ ...data, discounts: next });
  }

  function removeDiscount(index) {
    onChange({
      ...data,
      discounts: discounts.filter((_, idx) => idx !== index)
    });
  }

  function sanitizeIntegerInput(raw, { max } = {}) {
    const digitsOnly = String(raw).replace(/\D/g, '');
    if (digitsOnly === '') return '';
    const cleaned = digitsOnly.replace(/^0+(?=\d)/, '');
    const num = Number(cleaned);
    if (max !== undefined && num > max) return max;
    return num;
  }

  function updateItem(index, field, value) {
    const nextItems = data.items.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onChange({ ...data, items: nextItems });
  }

  function updateItemFields(index, patch) {
    const nextItems = data.items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...data, items: nextItems });
  }

  function addItem() {
    onChange({
      ...data,
      items: [
        ...data.items,
        {
          name: 'Produk Hijab Baru',
          variant: '',
          qty: 1,
          price: '',
          discountType: 'rp',
          discountValue: 0
        }
      ]
    });
  }

  function removeItem(index) {
    onChange({
      ...data,
      items: data.items.filter((_, idx) => idx !== index)
    });
  }

  return (
    <aside className="editor-panel no-print" aria-label={`Editor ${heading}`}>
      <div className="editor-heading">{heading}</div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="f-invoice-no">
            {invoiceLabel}{' '}
            {!manualInvoiceNo && <span className="auto-tag">Otomatis</span>}
          </label>
          <button
            type="button"
            className="inline-toggle-btn"
            onClick={() => setManualInvoiceNo((v) => !v)}
          >
            {manualInvoiceNo ? 'Kunci' : 'Ubah'}
          </button>
        </div>
        <input
          id="f-invoice-no"
          type="text"
          className={manualInvoiceNo ? '' : 'input-readonly'}
          readOnly={!manualInvoiceNo}
          value={data.invoice_no}
          onChange={(e) => updateField('invoice_no', e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="f-date">{dateLabel}</label>
        <input
          id="f-date"
          type="text"
          value={data.date}
          onChange={(e) => updateField('date', e.target.value)}
        />
      </div>

      {showDueDate && (
        <div className="field">
          <label htmlFor="f-due-date">Batas Bayar / Jatuh Tempo</label>
          <input
            id="f-due-date"
            type="text"
            placeholder="cth: 1x24 Jam setelah terbit"
            value={data.dueDate || ''}
            onChange={(e) => updateField('dueDate', e.target.value)}
          />
        </div>
      )}

      <div className="field">
        <label htmlFor="f-customer">{customerLabel}</label>
        <input
          id="f-customer"
          type="text"
          value={data.customer}
          onChange={(e) => updateField('customer', e.target.value)}
        />
      </div>

      <div className="field-grid-2">
        <div className="field">
          <label htmlFor="f-customer-type">Tipe Pelanggan</label>
          <select
            id="f-customer-type"
            value={data.customerType}
            onChange={(e) => updateField('customerType', e.target.value)}
          >
            {CUSTOMER_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-payment">Metode Bayar</label>
          <select
            id="f-payment"
            value={data.paymentMethod}
            onChange={(e) => updateField('paymentMethod', e.target.value)}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showNote ? (
        <div className="field-grid-2">
          <div className="field">
            <label htmlFor="f-cashier">{cashierLabel}</label>
            <input
              id="f-cashier"
              type="text"
              value={data.cashier}
              onChange={(e) => updateField('cashier', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="f-note">Catatan</label>
            <input
              id="f-note"
              type="text"
              value={data.note}
              onChange={(e) => updateField('note', e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="field">
          <label htmlFor="f-cashier">{cashierLabel}</label>
          <input
            id="f-cashier"
            type="text"
            value={data.cashier}
            onChange={(e) => updateField('cashier', e.target.value)}
          />
        </div>
      )}

      {/* Bagian Multi-Diskon Transaksi Terstruktur */}
      <div className="discount-editor-box">
        <div className="discount-editor-header">
          <span className="discount-editor-title">Diskon Transaksi</span>
          <div className="discount-header-actions">
            {totals.totalOrderDiscount > 0 && (
              <span className="discount-preview-pill">
                - {formatRupiah(totals.totalOrderDiscount)}
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => addDiscount('Diskon Reseller')}
            >
              + Tambah
            </button>
          </div>
        </div>

        {discounts.length === 0 ? (
          <div className="discount-empty-state">
            <p className="discount-empty-text">
              Belum ada diskon. Pilih jenis diskon di bawah untuk menambahkan:
            </p>
            <div className="discount-quick-chips">
              {[
                'Diskon Reseller',
                'Diskon Member',
                'Promo Butik',
                'Voucher / Kupon',
                'Diskon Grosir',
                'Flash Sale',
                'Diskon Bundling'
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="discount-chip"
                  onClick={() => addDiscount(preset)}
                >
                  + {preset.replace('Diskon ', '')}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="discount-list">
            {discounts.map((disc, idx) => {
              const discType = disc.type === 'percent' ? 'percent' : 'rp';
              const selectedPreset =
                disc.preset ||
                (DISCOUNT_PRESETS.includes(disc.label)
                  ? disc.label
                  : CUSTOM_DISCOUNT_OPTION);
              const calcRow = totals.orderDiscountRows[idx];

              return (
                <div key={disc.id || idx} className="discount-card">
                  <div className="discount-card-top">
                    <select
                      aria-label={`Jenis diskon ${idx + 1}`}
                      value={selectedPreset}
                      onChange={(e) => {
                        const chosen = e.target.value;
                        updateDiscount(idx, {
                          preset: chosen,
                          label:
                            chosen === CUSTOM_DISCOUNT_OPTION
                              ? disc.label && !DISCOUNT_PRESETS.includes(disc.label)
                                ? disc.label
                                : ''
                              : chosen
                        });
                      }}
                    >
                      {DISCOUNT_PRESETS.map((preset) => (
                        <option key={preset} value={preset}>
                          {preset}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="discount-remove-btn"
                      aria-label="Hapus diskon"
                      title="Hapus diskon"
                      onClick={() => removeDiscount(idx)}
                    >
                      &times;
                    </button>
                  </div>

                  {selectedPreset === CUSTOM_DISCOUNT_OPTION && (
                    <div className="field">
                      <input
                        type="text"
                        placeholder="Nama diskon custom..."
                        value={disc.label}
                        onChange={(e) =>
                          updateDiscount(idx, { label: e.target.value })
                        }
                      />
                    </div>
                  )}

                  <div className="discount-input-row">
                    <div
                      className="discount-type-toggle compact"
                      role="group"
                      aria-label="Tipe diskon"
                    >
                      <button
                        type="button"
                        className={`discount-type-btn ${discType === 'rp' ? 'active' : ''}`}
                        onClick={() =>
                          updateDiscount(idx, { type: 'rp', value: 0 })
                        }
                      >
                        Rp
                      </button>
                      <button
                        type="button"
                        className={`discount-type-btn ${discType === 'percent' ? 'active' : ''}`}
                        onClick={() =>
                          updateDiscount(idx, { type: 'percent', value: 0 })
                        }
                      >
                        %
                      </button>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Nilai diskon transaksi"
                      placeholder={discType === 'percent' ? '0 - 100' : 'Nominal Rp'}
                      value={disc.value === 0 || disc.value === '' || disc.value === undefined ? '' : disc.value}
                      onChange={(e) => {
                        const val = sanitizeIntegerInput(e.target.value, {
                          max: discType === 'percent' ? 100 : undefined
                        });
                        updateDiscount(idx, { value: val });
                      }}
                    />
                    {calcRow && calcRow.amount > 0 && (
                      <span className="item-discount-preview">
                        -{formatRupiah(calcRow.amount)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="field">
        <label htmlFor="f-cash-given">{cashLabel}</label>
        <input
          id="f-cash-given"
          type="text"
          inputMode="numeric"
          placeholder="Kosongkan jika non-tunai"
          value={
            data.cashGiven === null || data.cashGiven === undefined || data.cashGiven === ''
              ? ''
              : data.cashGiven
          }
          onChange={(e) => {
            const val = sanitizeIntegerInput(e.target.value);
            updateField('cashGiven', val === '' ? null : val);
          }}
        />
      </div>

      <div className="items-editor">
        <div className="items-editor-header">
          <span className="editor-heading editor-heading-plain">
            {itemsHeading}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={addItem}
          >
            + Tambah Item
          </button>
        </div>

        <div className="items-editor-list">
          {data.items.map((item, idx) => {
            const itemDiscountType =
              item.discountType === 'percent' ? 'percent' : 'rp';
            const rowCalc = totals.itemRows[idx];
            return (
              <div key={idx} className="item-editor-card">
                <input
                  type="text"
                  placeholder="Nama produk hijab"
                  value={item.name}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                />
                <div className="item-editor-row">
                  <div className="item-mini-field">
                    <label>Varian</label>
                    <input
                      type="text"
                      placeholder="Warna/tipe"
                      value={item.variant}
                      onChange={(e) => updateItem(idx, 'variant', e.target.value)}
                    />
                  </div>
                  <div className="item-mini-field">
                    <label>Qty</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="1"
                      value={item.qty === '' || item.qty === undefined ? '' : item.qty}
                      onChange={(e) => {
                        const val = sanitizeIntegerInput(e.target.value);
                        updateItem(idx, 'qty', val);
                      }}
                      onBlur={() => {
                        if (item.qty === '' || !item.qty || Number(item.qty) < 1) {
                          updateItem(idx, 'qty', 1);
                        }
                      }}
                    />
                  </div>
                  <div className="item-mini-field">
                    <label>Harga (Rp)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Harga manual"
                      value={item.price === '' || item.price === undefined ? '' : item.price}
                      onChange={(e) => {
                        const val = sanitizeIntegerInput(e.target.value);
                        updateItem(idx, 'price', val);
                      }}
                      onBlur={() => {
                        if (item.price === '') {
                          updateItem(idx, 'price', 0);
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Diskon per Item */}
                <div className="item-discount-row">
                  <span className="item-discount-label">Disc:</span>
                  <div className="discount-type-toggle compact">
                    <button
                      type="button"
                      className={`discount-type-btn ${itemDiscountType === 'rp' ? 'active' : ''}`}
                      onClick={() =>
                        updateItemFields(idx, {
                          discountType: 'rp',
                          discountValue: 0
                        })
                      }
                    >
                      Rp
                    </button>
                    <button
                      type="button"
                      className={`discount-type-btn ${itemDiscountType === 'percent' ? 'active' : ''}`}
                      onClick={() =>
                        updateItemFields(idx, {
                          discountType: 'percent',
                          discountValue: 0
                        })
                      }
                    >
                      %
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={itemDiscountType === 'percent' ? '0 - 100' : 'Rp 0'}
                    value={
                      item.discountValue === 0 ||
                      item.discountValue === '' ||
                      item.discountValue === undefined
                        ? ''
                        : item.discountValue
                    }
                    onChange={(e) => {
                      const val = sanitizeIntegerInput(e.target.value, {
                        max: itemDiscountType === 'percent' ? 100 : undefined
                      });
                      updateItem(idx, 'discountValue', val);
                    }}
                  />
                  {rowCalc && rowCalc.discountAmount > 0 && (
                    <span className="item-discount-preview">
                      -{formatRupiah(rowCalc.discountAmount)}
                    </span>
                  )}
                </div>

                {data.items.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger-ghost align-end"
                    onClick={() => removeItem(idx)}
                  >
                    Hapus Item
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {totals.totalDiscount > 0 && (
        <div className="editor-savings-summary">
          <span>Total Hemat Pelanggan:</span>
          <strong>{formatRupiah(totals.totalDiscount)}</strong>
        </div>
      )}
    </aside>
  );
}
