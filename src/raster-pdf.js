/**
 * 【繁體中文註解版】把已繪製頁面包裝為 PDF
 * 將點陣頁面與紙張尺寸組成 PDF 結構，供 QR 與看板匯出共用。
 * 畫布像素與 PDF 點數是不同單位，換算要保持長寬比；點陣 PDF 的文字不等同可搜尋文字。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// Small PDF 1.4 writer for browser-rendered JPEG pages. No HTML parser or remote fonts.
export class RasterPDF {
  constructor(widthMm = 210, heightMm = 297) {
    this.width = (widthMm * 72) / 25.4;
    this.height = (heightMm * 72) / 25.4;
    this.pages = [];
  }
  addCanvas(canvas) {
    const base64 = canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    this.pages.push({
      width: canvas.width,
      height: canvas.height,
      bytes: Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)),
    });
  }
  bytes() {
    // PDF 交叉參照表使用實際位元組偏移。混合文字與影像資料時不能用 JavaScript 字串長度代替。
    if (!this.pages.length) throw Error('PDF 沒有頁面。');
    const chunks = [],
      offsets = [0],
      encoder = new TextEncoder();
    let position = 0;
    const push = (value) => {
      const bytes = typeof value === 'string' ? encoder.encode(value) : value;
      chunks.push(bytes);
      position += bytes.length;
    };
    const object = (id, body) => {
      offsets[id] = position;
      push(id + ' 0 obj\n');
      push(body);
      push('\nendobj\n');
    };
    push('%PDF-1.4\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(
      2,
      '<< /Type /Pages /Count ' +
        this.pages.length +
        ' /Kids [' +
        this.pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') +
        '] >>',
    );
    const w = this.width.toFixed(4),
      h = this.height.toFixed(4);
    this.pages.forEach((p, i) => {
      const id = 3 + i * 3;
      object(
        id,
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
          w +
          ' ' +
          h +
          '] /Resources << /XObject << /Im0 ' +
          (id + 1) +
          ' 0 R >> >> /Contents ' +
          (id + 2) +
          ' 0 R >>',
      );
      offsets[id + 1] = position;
      push(
        id +
          1 +
          ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' +
          p.width +
          ' /Height ' +
          p.height +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
          p.bytes.length +
          ' >>\nstream\n',
      );
      push(p.bytes);
      push('\nendstream\nendobj\n');
      const commands = 'q\n' + w + ' 0 0 ' + h + ' 0 0 cm\n/Im0 Do\nQ\n';
      object(
        id + 2,
        '<< /Length ' + encoder.encode(commands).length + ' >>\nstream\n' + commands + 'endstream',
      );
    });
    const xref = position;
    push('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) push(String(offset).padStart(10, '0') + ' 00000 n \n');
    push(
      'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n',
    );
    const out = new Uint8Array(position);
    let cursor = 0;
    for (const c of chunks) {
      out.set(c, cursor);
      cursor += c.length;
    }
    return out;
  }
  blob() {
    return new Blob([this.bytes()], { type: 'application/pdf' });
  }
}
