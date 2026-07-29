// Direct PDF download via html2canvas + jsPDF — no print dialog
export async function exportPDF(elementId: string, filename: string) {
  const { default: html2canvas } = await import('html2canvas');
  const { default: jsPDF } = await import('jspdf');

  const el = document.getElementById(elementId);
  if (!el) return;

  // Temporarily make the element visible in flow so html2canvas can measure it
  const prev = {
    position: el.style.position,
    left: el.style.left,
    top: el.style.top,
    visibility: el.style.visibility,
    width: el.style.width,
  };

  el.style.position = 'absolute';
  el.style.left = '0px';
  el.style.top = `${document.body.scrollHeight + 100}px`;
  el.style.visibility = 'visible';
  el.style.width = '794px'; // A4 portrait at 96dpi

  // Let the browser repaint
  await new Promise(r => setTimeout(r, 300));

  const canvas = await html2canvas(el, {
    scale: 1.5,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  // Restore
  el.style.position = prev.position;
  el.style.left = prev.left;
  el.style.top = prev.top;
  el.style.visibility = prev.visibility;
  el.style.width = prev.width;

  // A4 portrait: 210 x 297 mm
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;

  // Convert canvas px → mm
  const imgW = pageW;
  const imgH = (canvas.height * pageW) / canvas.width;

  let remaining = imgH;
  let srcY = 0; // in mm

  while (remaining > 0) {
    const sliceH = Math.min(pageH, remaining);
    // Crop a page-height slice from the canvas
    const srcPx = (srcY / imgH) * canvas.height;
    const slicePxH = (sliceH / imgH) * canvas.height;

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = slicePxH;
    const ctx = pageCanvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    ctx.drawImage(canvas, 0, srcPx, canvas.width, slicePxH, 0, 0, canvas.width, slicePxH);

    const imgData = pageCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, imgW, sliceH);

    remaining -= sliceH;
    srcY += sliceH;
    if (remaining > 0) pdf.addPage();
  }

  pdf.save(filename);
}
