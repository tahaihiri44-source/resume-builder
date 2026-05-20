import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

/**
 * Clone a page node off-screen for a clean capture (no preview zoom/transform).
 */
const clonePageForCapture = (pageElement) => {
  const clone = pageElement.cloneNode(true);
  clone.style.position = 'fixed';
  clone.style.left = '-10000px';
  clone.style.top = '0';
  clone.style.zIndex = '-1';
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.margin = '0';
  clone.style.overflow = 'visible';
  clone.style.width = '210mm';
  clone.style.minHeight = '297mm';
  clone.style.height = 'auto';
  clone.style.background = '#ffffff';

  document.body.appendChild(clone);
  return clone;
};

/**
 * Capture page — do not pass width/height (causes overlapping text in html2canvas).
 */
const capturePageCanvas = async (pageElement) => {
  const clone = clonePageForCapture(pageElement);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      scrollX: 0,
      scrollY: -window.scrollY
    });
    return canvas;
  } finally {
    document.body.removeChild(clone);
  }
};

/**
 * Fit one resume page canvas onto exactly one A4 PDF page (scale down if taller).
 */
const addPageToPdf = (pdf, canvas, isFirstPdfPage) => {
  if (!isFirstPdfPage) {
    pdf.addPage();
  }

  const imgData = canvas.toDataURL('image/png');
  const naturalHeightMm = (canvas.height / canvas.width) * A4_WIDTH_MM;

  if (naturalHeightMm <= A4_HEIGHT_MM) {
    pdf.addImage(imgData, 'PNG', 0, 0, A4_WIDTH_MM, naturalHeightMm);
    return;
  }

  // Scale down to fit one A4 page without squashing text internally
  const scale = A4_HEIGHT_MM / naturalHeightMm;
  const drawWidth = A4_WIDTH_MM * scale;
  const drawHeight = A4_HEIGHT_MM;
  const offsetX = (A4_WIDTH_MM - drawWidth) / 2;
  pdf.addImage(imgData, 'PNG', offsetX, 0, drawWidth, drawHeight);
};

/**
 * Export resume: one PDF page per `.resume-page` (expects 2 pages).
 */
export const exportResumeToPDF = async (containerId, fileName = 'resume.pdf') => {
  try {
    const container = document.getElementById(containerId);

    if (!container) {
      throw new Error('Could not find the resume template to export');
    }

    let pages = Array.from(container.querySelectorAll('.resume-page'));

    if (pages.length === 0) {
      pages = [container];
    }

    const pdf = new jsPDF({
      format: 'a4',
      unit: 'mm',
      orientation: 'portrait'
    });

    for (let i = 0; i < pages.length; i++) {
      const canvas = await capturePageCanvas(pages[i]);
      addPageToPdf(pdf, canvas, i === 0);
    }

    pdf.save(fileName);
    return true;
  } catch (error) {
    console.error('Error exporting resume to PDF:', error);
    throw error;
  }
};
