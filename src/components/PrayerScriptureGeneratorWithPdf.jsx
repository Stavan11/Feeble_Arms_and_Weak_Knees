import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function PrayerScriptureGenerator() {
  const [name, setName] = useState('Rohan');
  const [translation, setTranslation] = useState('ASV');
  const [reference, setReference] = useState('Psalms 91:1-2');
  const [tone, setTone] = useState('reverent');
  const [output, setOutput] = useState('');
  const [attribution, setAttribution] = useState('');
  const [loading, setLoading] = useState(false);
  const prayerRef = useRef(null);

  async function fetchVerse() {
    setLoading(true);
    try {
      const resp = await fetch('/api/getVerse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ translation, reference }),
      });
      const data = await resp.json();
      setLoading(false);
      if (!resp.ok) {
        alert(data.error || 'Failed to fetch verse');
        return null;
      }
      setAttribution(data.copyright || '');
      return data.text;
    } catch (err) {
      setLoading(false);
      alert('Network or server error: ' + String(err));
      return null;
    }
  }

  function transformToPrayer(text, personName, tone) {
    if (!text) return '';

    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const replacements = [
      [/\bI\b/g, 'you'],
      [/\bI'm\b/g, 'you are'],
      [/\bmy\b/g, 'your'],
      [/\bme\b/g, 'you'],
      [/\bus\b/g, personName ? personName : 'you'],
      [/\bhe\b/g, personName ? personName : 'you'],
      [/\bshe\b/g, personName ? personName : 'you'],
      [/\bthey\b/g, personName ? personName : 'you'],
      [/\bthee\b/g, personName ? personName : 'you'],
      [/\bthou\b/g, personName ? personName : 'you'],
      [/\byourself\b/g, personName ? `${personName}` : 'you'],
      [/\bthy\b/g, 'your'],
      [/\bshall\b/g, 'may'],
    ];

    function applyReplacements(s) {
      let r = s;
      replacements.forEach(([pat, rep]) => {
        r = r.replace(pat, rep);
      });
      return r;
    }

    const prayerLines = lines.map((line) => {
      const lower = line.toLowerCase();
      if (/^he\b|^she\b|^surely he\b|^he that\b/.test(lower)) {
        const converted = applyReplacements(line);
        return `Lord, may ${personName} ${converted.replace(/^you\s+/, '').replace(/^may\s+/, '').trim()}.`;
      }
      if (/\bI\b/.test(line) || /\bmy\b/.test(line)) {
        const converted = applyReplacements(line);
        return `We pray that ${personName} ${converted}.`;
      }
      const converted = applyReplacements(line);
      return `Lord, may ${personName} ${converted.replace(/^you\s+/, '').trim()}.`;
    });

    if (tone === 'reverent') return prayerLines.join(' \n\n') + '\n\nAmen.';
    if (tone === 'casual') return prayerLines.join(' \n\n') + '\n\nThanks, amen.';
    return prayerLines.join(' \n\n');
  }

  async function handleGenerate(e) {
    e && e.preventDefault();
    const text = await fetchVerse();
    if (!text) return;
    const prayer = transformToPrayer(text, name || 'Friend', tone);
    setOutput(prayer);
  }

  async function handleDownloadPdf() {
    if (!output) {
      await handleGenerate();
      if (!output) return;
    }
    const node = prayerRef.current;
    if (!node) return;

    const canvas = await html2canvas(node, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgScaledWidth = imgWidth * ratio;
    const imgScaledHeight = imgHeight * ratio;
    const marginX = (pdfWidth - imgScaledWidth) / 2;
    const marginY = 40;

    pdf.addImage(imgData, 'PNG', marginX, marginY, imgScaledWidth, imgScaledHeight);
    pdf.save(`${(name || 'prayer').replace(/\s+/g, '_')}.pdf`);
  }

  return (
    <div style={{ width: 820, margin: '12px auto', padding: 20, background: 'white', borderRadius: 8, boxShadow: '0 6px 18px rgba(15,23,42,0.08)' }}>
      <h1 style={{ fontSize: 20, marginBottom: 8 }}>Scripture → Personalized Prayer (prototype)</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Name to pray for</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
        </div>

        <div>
          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Translation</label>
          <select value={translation} onChange={(e) => setTranslation(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }}>
            <option value="ASV">ASV (public domain)</option>
            <option value="KJV">KJV (public domain)</option>
            <option value="ESV">ESV (requires API key)</option>
            <option value="NKJV">NKJV (requires API key)</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Reference (e.g. Psalms 91:1-2)</label>
          <input value={reference} onChange={(e) => setReference(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
        </div>

        <div>
          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Tone</label>
          <select value={tone} onChange={(e) => setTone(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }}>
            <option value="reverent">Reverent</option>
            <option value="casual">Casual</option>
            <option value="formal">Formal</option>
          </select>
        </div>

        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={handleGenerate} style={{ padding: '8px 12px' }}>{loading ? 'Loading...' : 'Generate Prayer'}</button>
          <button onClick={handleDownloadPdf} style={{ padding: '8px 12px' }}>Download PDF</button>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <h3 style={{ marginBottom: 6 }}>Generated Prayer</h3>
        <div ref={prayerRef} style={{ background: 'var(--accent)', padding: 18, minHeight: 120, whiteSpace: 'pre-wrap', borderRadius: 6 }}>
          {output || '(click Generate Prayer)'}
        </div>
        {attribution && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--muted)' }}>{attribution}</div>}
      </div>
    </div>
  );
}
