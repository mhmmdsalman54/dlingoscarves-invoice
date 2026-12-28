export const bankInfo = {
  bank: 'Bank Neo Commerce',
  accountNumber: '9010008483940599985',
  accountName: 'Dlingoscarves'
};

export const CUSTOMER_TYPES = [
  'Pelanggan Retail',
  'Reseller Resmi',
  'Mitra Butik',
  'Grosir'
];

export const PAYMENT_METHODS = [
  'Tunai / Cash',
  'QRIS Dinamis',
  'Transfer Bank Neo Commerce',
  'Transfer Bank BCA'
];

export const DISCOUNT_PRESETS = [
  'Diskon Reseller',
  'Diskon Member',
  'Diskon Grosir',
  'Promo Butik',
  'Promo Musiman / Ramadhan',
  'Flash Sale',
  'Voucher / Kupon',
  'Diskon Bundling',
  'Potongan Khusus',
  'Lainnya (Custom)'
];

export const CUSTOM_DISCOUNT_OPTION = 'Lainnya (Custom)';

function clampPercent(value) {
  return Math.min(100, Math.max(0, Number(value) || 0));
}

function computeDiscountAmount(baseAmount, type, value) {
  const safeBase = Math.max(0, Number(baseAmount) || 0);
  const safeValue = Math.max(0, Number(value) || 0);
  if (safeValue <= 0 || safeBase <= 0) return 0;

  if (type === 'percent') {
    return Math.round((safeBase * clampPercent(safeValue)) / 100);
  }

  return Math.min(safeBase, Math.round(safeValue));
}

export function formatRupiah(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })
    .format(num)
    .replace(/\u00A0/g, ' ');
}

export function terbilang(bilangan) {
  const angka = Math.floor(Math.abs(Number(bilangan) || 0));
  if (angka === 0) return 'Nol Rupiah';

  const satuan = [
    '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima',
    'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
  ];

  function baca(n) {
    if (n < 12) return satuan[n];
    if (n < 20) return `${baca(n - 10)} Belas`;
    if (n < 100) return `${baca(Math.floor(n / 10))} Puluh ${baca(n % 10)}`;
    if (n < 200) return `Seratus ${baca(n - 100)}`;
    if (n < 1000) return `${baca(Math.floor(n / 100))} Ratus ${baca(n % 100)}`;
    if (n < 2000) return `Seribu ${baca(n - 1000)}`;
    if (n < 1000000) return `${baca(Math.floor(n / 1000))} Ribu ${baca(n % 1000)}`;
    if (n < 1000000000) return `${baca(Math.floor(n / 1000000))} Juta ${baca(n % 1000000)}`;
    if (n < 1000000000000) return `${baca(Math.floor(n / 1000000000))} Miliar ${baca(n % 1000000000)}`;
    return `${baca(Math.floor(n / 1000000000000))} Triliun ${baca(n % 1000000000000)}`;
  }

  return `${baca(angka).replace(/\s+/g, ' ').trim()} Rupiah`;
}

export function formatCurrentDateTime() {
  return new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatCurrentDate() {
  return new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function calculateTotals(data) {
  const itemRows = (data.items || []).map((item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const price = Math.max(0, Number(item.price) || 0);
    const gross = qty * price;
    const discountType = item.discountType === 'percent' ? 'percent' : 'rp';
    const rawDiscountValue = Math.max(0, Number(item.discountValue) || 0);
    const discountValue =
      discountType === 'percent' ? clampPercent(rawDiscountValue) : rawDiscountValue;
    const discountAmount = computeDiscountAmount(gross, discountType, discountValue);
    const net = Math.max(0, gross - discountAmount);

    return {
      qty,
      price,
      gross,
      discountType,
      discountValue,
      discountAmount,
      net
    };
  });

  const grossSubtotal = itemRows.reduce((acc, row) => acc + row.gross, 0);
  const totalItemDiscount = itemRows.reduce((acc, row) => acc + row.discountAmount, 0);
  const afterItemSubtotal = Math.max(0, grossSubtotal - totalItemDiscount);

  const rawDiscounts = Array.isArray(data.discounts)
    ? data.discounts
    : (data.discountValue !== undefined && data.discountValue !== null && data.discountValue !== '') ||
        Number(data.discount) > 0
      ? [
          {
            label: data.discountLabel || 'Diskon Reseller',
            type: data.discountType === 'percent' ? 'percent' : 'rp',
            value:
              data.discountValue !== undefined && data.discountValue !== null && data.discountValue !== ''
                ? Number(data.discountValue) || 0
                : Number(data.discount) || 0
          }
        ]
      : [];

  let remainingBase = afterItemSubtotal;
  const orderDiscountRows = rawDiscounts.map((disc) => {
    const label = (disc.label || 'Diskon').trim() || 'Diskon';
    const type = disc.type === 'percent' ? 'percent' : 'rp';
    const rawValue = Math.max(0, Number(disc.value) || 0);
    const value = type === 'percent' ? clampPercent(rawValue) : rawValue;
    const amount = computeDiscountAmount(remainingBase, type, value);
    remainingBase = Math.max(0, remainingBase - amount);
    return {
      id: disc.id,
      label,
      type,
      value,
      amount
    };
  });

  const activeOrderDiscounts = orderDiscountRows.filter((row) => row.amount > 0);
  const totalOrderDiscount = orderDiscountRows.reduce((acc, row) => acc + row.amount, 0);

  const totalDiscount = totalItemDiscount + totalOrderDiscount;
  const grandTotal = Math.max(0, afterItemSubtotal - totalOrderDiscount);
  const hasCash =
    data.cashGiven !== null &&
    data.cashGiven !== '' &&
    data.cashGiven !== undefined &&
    !Number.isNaN(Number(data.cashGiven));
  const cashGivenNum = hasCash ? Number(data.cashGiven) : null;
  const changeNum = hasCash ? Math.max(0, cashGivenNum - grandTotal) : null;

  return {
    itemRows,
    subtotal: grossSubtotal,
    totalItemDiscount,
    afterItemSubtotal,
    orderDiscountRows,
    activeOrderDiscounts,
    orderDiscountAmount: totalOrderDiscount,
    totalOrderDiscount,
    discount: totalDiscount,
    totalDiscount,
    grandTotal,
    hasCash,
    cashGivenNum,
    changeNum
  };
}

const DOC_PREFIX = {
  pembayaran: 'INV-PAY',
  pelunasan: 'INV',
  struk: 'STR'
};

const STORAGE_KEY_PREFIX = 'dlingo_doc_seq';
const memorySeqFallback = {};

export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function getSeqStorageKey(docType, dateKey) {
  return `${STORAGE_KEY_PREFIX}_${docType}_${dateKey}`;
}

function readSequence(docType, dateKey) {
  const key = getSeqStorageKey(docType, dateKey);
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = Number.parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return memorySeqFallback[key] || 0;
  }
}

function writeSequence(docType, dateKey, value) {
  const key = getSeqStorageKey(docType, dateKey);
  const safeVal = Math.max(0, Math.floor(Number(value) || 0));
  memorySeqFallback[key] = safeVal;
  try {
    window.localStorage.setItem(key, String(safeVal));
  } catch {
    // Fallback in-memory sequence already updated
  }
}

export function formatInvoiceNumber(docType, seq, dateKey = getDateKey()) {
  const prefix = DOC_PREFIX[docType] || 'INV';
  const padded = String(Math.max(1, seq)).padStart(3, '0');
  return `${prefix}-${dateKey}-${padded}`;
}

export function peekNextInvoiceNumber(docType) {
  const dateKey = getDateKey();
  const lastSeq = readSequence(docType, dateKey);
  const nextSeq = lastSeq + 1;
  return {
    number: formatInvoiceNumber(docType, nextSeq, dateKey),
    seq: nextSeq,
    dateKey
  };
}

export function markInvoiceNumberUsed(docType, seq, dateKey = getDateKey()) {
  if (!Number.isFinite(seq) || seq < 1) return;
  const current = readSequence(docType, dateKey);
  if (seq > current) {
    writeSequence(docType, dateKey, seq);
  }
}

export function allocateNextInvoiceNumber(docType, currentMeta) {
  if (currentMeta && Number.isFinite(currentMeta.seq)) {
    markInvoiceNumberUsed(docType, currentMeta.seq, currentMeta.dateKey);
  }
  return peekNextInvoiceNumber(docType);
}

export function createDefaultTransaction(docType = 'pelunasan') {
  const meta = peekNextInvoiceNumber(docType);
  return {
    invoice_no: meta.number,
    _seq: meta.seq,
    _dateKey: meta.dateKey,
    date: formatCurrentDate(),
    customer: 'Pelanggan Umum Butik',
    customerType: 'Pelanggan Retail',
    paymentMethod: 'Tunai / Cash',
    cashier: 'Fatimah Az-Zahra',
    note: 'Transaksi Pembelian Butik',
    discounts: [],
    cashGiven: 200000,
    items: [
      {
        name: 'Pashmina Ceruty Babydoll Sage',
        variant: 'Sage Green',
        qty: 2,
        price: 45000,
        discountType: 'rp',
        discountValue: 0
      },
      {
        name: 'Voal Miracle Plain Mocca',
        variant: 'Mocca',
        qty: 1,
        price: 55000,
        discountType: 'rp',
        discountValue: 0
      }
    ]
  };
}

export function createPembayaranDefault() {
  const base = createDefaultTransaction('pembayaran');
  return {
    ...base,
    dueDate: '1x24 Jam setelah terbit',
    paymentMethod: 'Transfer Bank Neo Commerce',
    cashGiven: null
  };
}

export function createPelunasanDefault() {
  return createDefaultTransaction('pelunasan');
}

export function createStrukDefault() {
  const base = createDefaultTransaction('struk');
  return {
    ...base,
    date: formatCurrentDateTime()
  };
}

