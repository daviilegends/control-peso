// Genera un .xlsx real (zip sin compresión). hojas: [{n, anchos, filas}]; celda: número, texto, null o {f: número, e: estilo}
const XLSX = (() => {
  const tab = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = tab[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const esc = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const col = i => { let s = ''; for (i++; i; i = (i - 1) / 26 | 0) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  function zip(A) {
    const te = new TextEncoder(), P = [], C = []; let o = 0, cs = 0;
    for (const [n, t] of A) {
      const N = te.encode(n), D = te.encode(t), c = crc(D), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46));
      [[0, 0x04034b50, 4], [4, 20], [6, 0x800], [8, 0], [10, 0], [12, 33], [14, c, 4], [18, D.length, 4], [22, D.length, 4], [26, N.length], [28, 0]].forEach(([p, v, z]) => z ? h.setUint32(p, v, true) : h.setUint16(p, v, true));
      [[0, 0x02014b50, 4], [4, 20], [6, 20], [8, 0x800], [10, 0], [12, 0], [14, 33], [16, c, 4], [20, D.length, 4], [24, D.length, 4], [28, N.length], [42, o, 4]].forEach(([p, v, z]) => z ? d.setUint32(p, v, true) : d.setUint16(p, v, true));
      P.push(new Uint8Array(h.buffer), N, D); C.push(new Uint8Array(d.buffer), N); o += 30 + N.length + D.length; cs += 46 + N.length;
    }
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, A.length, true); e.setUint16(10, A.length, true); e.setUint32(12, cs, true); e.setUint32(16, o, true);
    const all = [...P, ...C, new Uint8Array(e.buffer)], r = new Uint8Array(all.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of all) { r.set(x, p); p += x.length; } return r;
  }
  function crea(hojas) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', K = 'http://schemas.openxmlformats.org/package/2006/', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const hoja = h => `${X}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${h.filas[0].map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="18" customWidth="1"/>`).join('')}</cols><sheetData>${h.filas.map((f, r) => `<row r="${r + 1}">${f.map((c, i) => { const a = `r="${col(i)}${r + 1}"`; if (c == null || c === '') return ''; if (typeof c === 'number') return `<c ${a}><v>${c}</v></c>`; if (typeof c === 'object') return `<c ${a} s="${c.e}"><v>${c.f}</v></c>`; return `<c ${a} t="inlineStr"${r ? '' : ' s="3"'}><is><t xml:space="preserve">${esc(c)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`;
    return zip([
      ['[Content_Types].xml', `${X}<Types xmlns="${K}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${X}<Relationships xmlns="${K}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${hojas.map((h, i) => `<sheet name="${esc(h.n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${K}relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${X}<styleSheet xmlns="${M}"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/><numFmt numFmtId="165" formatCode="hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf numFmtId="164" applyNumberFormat="1" xfId="0"/><xf numFmtId="165" applyNumberFormat="1" xfId="0"/><xf fontId="1" applyFont="1" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hoja(h)])]);
  }
  return { crea };
})();
if (typeof module !== 'undefined') module.exports = XLSX;
