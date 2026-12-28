import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

function sanitizeFilename(name) {
  return String(name || 'dokumen-dlingoscarves')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'dokumen-dlingoscarves';
}

export async function exportElementToPdf({
  elementId = 'printable-document',
  filename = 'invoice',
  mode = 'a4',
  paperSize = '80'
}) {
  const el = document.getElementById(elementId);
  if (!el) {
    throw new Error('Dokumen tidak ditemukan untuk diekspor ke PDF.');
  }

  const prevShadow = el.style.boxShadow;
  const prevRadius = el.style.borderRadius;
  el.style.boxShadow = 'none';
  el.style.borderRadius = '0';

  try {
    const canvas = await html2canvas(el, {
      scale: mode === 'thermal' ? 2.5 : 2.2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      logging: false,
      windowWidth: mode === 'a4' ? 1200 : undefined,
      onclone: (clonedDoc) => {
        const clonedEl = clonedDoc.getElementById(elementId);
        if (!clonedEl) return;

        clonedEl.style.boxShadow = 'none';
        clonedEl.style.borderRadius = '0';

        if (mode === 'a4') {
          clonedEl.classList.add('pdf-export-a4');
          clonedEl.style.width = '740px';
          clonedEl.style.maxWidth = '740px';
          clonedEl.style.padding = '36px 40px';
          const scrollWrap = clonedEl.querySelector('.invoice-table-scroll');
          if (scrollWrap) {
            scrollWrap.style.overflow = 'visible';
          }
          const tableHint = clonedEl.querySelector('.invoice-table-hint');
          if (tableHint) {
            tableHint.style.display = 'none';
          }
        }
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const safeName = `${sanitizeFilename(filename)}.pdf`;

    if (mode === 'thermal') {
      const widthMm = paperSize === '58' ? 58 : 80;
      const paddingMm = paperSize === '58' ? 2 : 3;
      const contentWidthMm = widthMm - paddingMm * 2;
      const contentHeightMm = (canvas.height * contentWidthMm) / canvas.width;
      const pageHeightMm = Math.max(contentHeightMm + paddingMm * 2, 40);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [widthMm, pageHeightMm]
      });

      pdf.addImage(
        imgData,
        'PNG',
        paddingMm,
        paddingMm,
        contentWidthMm,
        contentHeightMm,
        undefined,
        'FAST'
      );
      pdf.save(safeName);
      return;
    }

    // Mode A4 (Invoice Pembayaran / Invoice Pelunasan)
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidthMm = pdf.internal.pageSize.getWidth();
    const pageHeightMm = pdf.internal.pageSize.getHeight();
    const marginX = 8;
    const marginY = 8;
    const printableWidthMm = pageWidthMm - marginX * 2;
    const printableHeightMm = pageHeightMm - marginY * 2;
    const imgHeightMm = (canvas.height * printableWidthMm) / canvas.width;

    if (imgHeightMm <= printableHeightMm) {
      pdf.addImage(
        imgData,
        'PNG',
        marginX,
        marginY,
        printableWidthMm,
        imgHeightMm,
        undefined,
        'FAST'
      );
    } else {
      let remainingHeight = imgHeightMm;
      let offsetY = 0;
      let pageIndex = 0;

      while (remainingHeight > 0) {
        if (pageIndex > 0) pdf.addPage();
        pdf.addImage(
          imgData,
          'PNG',
          marginX,
          marginY - offsetY,
          printableWidthMm,
          imgHeightMm,
          undefined,
          'FAST'
        );
        remainingHeight -= printableHeightMm;
        offsetY += printableHeightMm;
        pageIndex += 1;
      }
    }

    pdf.save(safeName);
  } finally {
    el.style.boxShadow = prevShadow;
    el.style.borderRadius = prevRadius;
  }
}
