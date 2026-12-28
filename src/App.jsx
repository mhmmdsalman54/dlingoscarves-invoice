import { useEffect, useState } from 'react';
import InvoiceDocument from './components/InvoiceDocument';
import ThermalReceipt from './components/ThermalReceipt';
import Toolbar from './components/Toolbar';
import TransactionEditor from './components/TransactionEditor';
import HomeSelector from './pages/HomeSelector';
import {
  allocateNextInvoiceNumber,
  createPelunasanDefault,
  createPembayaranDefault,
  createStrukDefault,
  markInvoiceNumberUsed
} from './utils/docHelpers';
import { exportElementToPdf } from './utils/exportPdf';

const VALID_ROUTES = ['home', 'pembayaran', 'pelunasan', 'struk'];

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromHash);
  const [editorVisible, setEditorVisible] = useState(true);
  const [mobileTab, setMobileTab] = useState('editor');
  const [paperSize, setPaperSize] = useState('80');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [pembayaranData, setPembayaranData] = useState(createPembayaranDefault);
  const [pelunasanData, setPelunasanData] = useState(createPelunasanDefault);
  const [strukData, setStrukData] = useState(createStrukDefault);

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRouteFromHash());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (route === 'home') {
      document.title = 'Pilih Invoice & Struk — Dlingoscarves';
    } else if (route === 'pembayaran') {
      document.title = `${pembayaranData.invoice_no || 'INV-000000'} — Invoice Pembayaran Dlingoscarves`;
    } else if (route === 'pelunasan') {
      document.title = `${pelunasanData.invoice_no || 'INV-000000'} — Invoice Pelunasan Dlingoscarves`;
    } else if (route === 'struk') {
      document.title = `${strukData.invoice_no || 'INV-000000'} — Struk Kasir Dlingoscarves`;
    }
  }, [route, pembayaranData.invoice_no, pelunasanData.invoice_no, strukData.invoice_no]);

  function navigate(nextRoute) {
    setRoute(nextRoute);
    setMobileTab('editor');
    window.location.hash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
  }

  function handleNewDocument(docType) {
    if (docType === 'pembayaran') {
      const next = allocateNextInvoiceNumber('pembayaran', {
        seq: pembayaranData._seq,
        dateKey: pembayaranData._dateKey
      });
      setPembayaranData({
        ...createPembayaranDefault(),
        invoice_no: next.number,
        _seq: next.seq,
        _dateKey: next.dateKey
      });
    } else if (docType === 'pelunasan') {
      const next = allocateNextInvoiceNumber('pelunasan', {
        seq: pelunasanData._seq,
        dateKey: pelunasanData._dateKey
      });
      setPelunasanData({
        ...createPelunasanDefault(),
        invoice_no: next.number,
        _seq: next.seq,
        _dateKey: next.dateKey
      });
    } else if (docType === 'struk') {
      const next = allocateNextInvoiceNumber('struk', {
        seq: strukData._seq,
        dateKey: strukData._dateKey
      });
      setStrukData({
        ...createStrukDefault(),
        invoice_no: next.number,
        _seq: next.seq,
        _dateKey: next.dateKey
      });
    }
  }

  function markCurrentUsed() {
    if (route === 'pembayaran') {
      markInvoiceNumberUsed('pembayaran', pembayaranData._seq, pembayaranData._dateKey);
    } else if (route === 'pelunasan') {
      markInvoiceNumberUsed('pelunasan', pelunasanData._seq, pelunasanData._dateKey);
    } else if (route === 'struk') {
      markInvoiceNumberUsed('struk', strukData._seq, strukData._dateKey);
    }
  }

  function handlePrint() {
    markCurrentUsed();
    window.print();
  }

  async function handleDownloadPdf() {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      markCurrentUsed();
      if (window.innerWidth <= 960 && mobileTab !== 'preview') {
        setMobileTab('preview');
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }
      if (route === 'pembayaran') {
        await exportElementToPdf({
          filename: `${pembayaranData.invoice_no || 'invoice-pembayaran'}-pembayaran`,
          mode: 'a4'
        });
      } else if (route === 'pelunasan') {
        await exportElementToPdf({
          filename: `${pelunasanData.invoice_no || 'invoice-pelunasan'}-pelunasan`,
          mode: 'a4'
        });
      } else if (route === 'struk') {
        await exportElementToPdf({
          filename: `${strukData.invoice_no || 'struk'}-${paperSize}mm`,
          mode: 'thermal',
          paperSize
        });
      }
    } catch (err) {
      console.error('Gagal membuat PDF:', err);
      window.alert('Gagal membuat PDF otomatis. Silakan coba lagi atau gunakan tombol Cetak.');
    } finally {
      setDownloadingPdf(false);
    }
  }

  function renderMobileTabs(previewLabel = 'Preview Dokumen') {
    return (
      <div className="mobile-view-tabs no-print" role="tablist" aria-label="Pilih tampilan">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'editor'}
          className={`mobile-tab-btn ${mobileTab === 'editor' ? 'active' : ''}`}
          onClick={() => setMobileTab('editor')}
        >
          Edit Data
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          className={`mobile-tab-btn ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          {previewLabel}
        </button>
      </div>
    );
  }

  if (route === 'home') {
    return <HomeSelector onNavigate={navigate} />;
  }

  if (route === 'pembayaran') {
    return (
      <>
        <Toolbar
          title="Invoice Pembayaran (Dengan VA)"
          activeRoute={route}
          onNavigate={navigate}
          editorVisible={editorVisible}
          onToggleEditor={() => setEditorVisible((v) => !v)}
          onNewDocument={() => handleNewDocument('pembayaran')}
          newDocumentLabel="+ Invoice Baru"
          onDownloadPdf={handleDownloadPdf}
          downloadingPdf={downloadingPdf}
          onPrint={handlePrint}
        />
        {renderMobileTabs('Preview Invoice')}
        <main
          className={`workspace mobile-tab-${mobileTab} ${editorVisible ? '' : 'hide-editor'}`}
        >
          {editorVisible && (
            <TransactionEditor
              key="pembayaran"
              data={pembayaranData}
              onChange={setPembayaranData}
              heading="Data Faktur"
              invoiceLabel="No. Invoice"
              dateLabel="Tanggal"
              cashLabel="Tunai Dibayar (Rp)"
              itemsHeading="Daftar Item"
              showDueDate
              showNote
            />
          )}
          <section className="preview-pane">
            <InvoiceDocument mode="pembayaran" data={pembayaranData} />
          </section>
        </main>
      </>
    );
  }

  if (route === 'pelunasan') {
    return (
      <>
        <Toolbar
          title="Invoice Pelunasan (Lunas — Tanpa VA)"
          activeRoute={route}
          onNavigate={navigate}
          editorVisible={editorVisible}
          onToggleEditor={() => setEditorVisible((v) => !v)}
          onNewDocument={() => handleNewDocument('pelunasan')}
          newDocumentLabel="+ Invoice Baru"
          onDownloadPdf={handleDownloadPdf}
          downloadingPdf={downloadingPdf}
          onPrint={handlePrint}
        />
        {renderMobileTabs('Preview Invoice')}
        <main
          className={`workspace mobile-tab-${mobileTab} ${editorVisible ? '' : 'hide-editor'}`}
        >
          {editorVisible && (
            <TransactionEditor
              key="pelunasan"
              data={pelunasanData}
              onChange={setPelunasanData}
              heading="Data Faktur"
              invoiceLabel="No. Faktur"
              dateLabel="Tanggal"
              cashLabel="Tunai Dibayar (Rp)"
              itemsHeading="Daftar Item"
              showDueDate={false}
              showNote
            />
          )}
          <section className="preview-pane">
            <InvoiceDocument mode="pelunasan" data={pelunasanData} />
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <Toolbar
        title="Struk Kasir Termal"
        activeRoute={route}
        onNavigate={navigate}
        showPaperToggle
        paperSize={paperSize}
        onPaperSizeChange={setPaperSize}
        editorVisible={editorVisible}
        onToggleEditor={() => setEditorVisible((v) => !v)}
        onNewDocument={() => handleNewDocument('struk')}
        newDocumentLabel="+ Struk Baru"
        onDownloadPdf={handleDownloadPdf}
        downloadingPdf={downloadingPdf}
        onPrint={handlePrint}
        printLabel="Cetak Struk"
      />
      {renderMobileTabs('Preview Struk')}
      <main
        className={`workspace workspace-struk mobile-tab-${mobileTab} ${editorVisible ? '' : 'hide-editor'}`}
      >
        {editorVisible && (
          <TransactionEditor
            key="struk"
            data={strukData}
            onChange={setStrukData}
            heading="Data Struk"
            invoiceLabel="No. Nota"
            dateLabel="Waktu"
            customerLabel="Pelanggan"
            cashierLabel="Kasir"
            cashLabel="Tunai Diterima (Rp)"
            itemsHeading="Produk Hijab"
            showDueDate={false}
            showNote={false}
          />
        )}
        <section className="preview-pane">
          <ThermalReceipt data={strukData} paperSize={paperSize} />
        </section>
      </main>
    </>
  );
}

