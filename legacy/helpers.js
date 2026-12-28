/**
 * Helper duplikat dari src/utils/formatRupiah.js & src/utils/terbilang.js
 * Ditulis tanpa ES module agar bisa langsung dijalankan lewat file:// maupun Live Server.
 */
(function (global) {
  function formatRupiah(value) {
    var num = Number(value) || 0;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num).replace(/\u00A0/g, ' ');
  }

  function terbilang(bilangan) {
    var angka = Math.floor(Math.abs(Number(bilangan) || 0));
    if (angka === 0) return 'Nol Rupiah';

    var satuan = [
      '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima',
      'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
    ];

    function baca(n) {
      if (n < 12) return satuan[n];
      if (n < 20) return baca(n - 10) + ' Belas';
      if (n < 100) return baca(Math.floor(n / 10)) + ' Puluh ' + baca(n % 10);
      if (n < 200) return 'Seratus ' + baca(n - 100);
      if (n < 1000) return baca(Math.floor(n / 100)) + ' Ratus ' + baca(n % 100);
      if (n < 2000) return 'Seribu ' + baca(n - 1000);
      if (n < 1000000) return baca(Math.floor(n / 1000)) + ' Ribu ' + baca(n % 1000);
      if (n < 1000000000) return baca(Math.floor(n / 1000000)) + ' Juta ' + baca(n % 1000000);
      if (n < 1000000000000) return baca(Math.floor(n / 1000000000)) + ' Miliar ' + baca(n % 1000000000);
      return baca(Math.floor(n / 1000000000000)) + ' Triliun ' + baca(n % 1000000000000);
    }

    return baca(angka).replace(/\s+/g, ' ').trim() + ' Rupiah';
  }

  function formatCurrentDateTime() {
    return new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatCurrentDate() {
    return new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  var bankInfo = {
    bank: 'Bank Neo Commerce',
    accountNumber: '9010008483940599985',
    accountName: 'Dlingoscarves'
  };

  function createDefaultTransaction() {
    return {
      invoice_no: 'INV-20261228-001',
      date: formatCurrentDate(),
      customer: 'Pelanggan Umum Butik',
      customerType: 'Pelanggan Retail',
      paymentMethod: 'Tunai / Cash',
      cashier: 'Fatimah Az-Zahra',
      note: 'Transaksi Pembelian Butik',
      discount: 0,
      cashGiven: 200000,
      items: [
        { name: 'Pashmina Ceruty Babydoll Sage', variant: 'Sage Green', qty: 2, price: 45000 },
        { name: 'Voal Miracle Plain Mocca', variant: 'Mocca', qty: 1, price: 55000 }
      ]
    };
  }

  global.DlingoDocHelpers = {
    bankInfo: bankInfo,
    formatRupiah: formatRupiah,
    terbilang: terbilang,
    formatCurrentDateTime: formatCurrentDateTime,
    formatCurrentDate: formatCurrentDate,
    createDefaultTransaction: createDefaultTransaction
  };
})(window);

