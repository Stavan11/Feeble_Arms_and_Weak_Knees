import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    const { translation, reference } = req.body;
    if (!translation || !reference) {
      res.status(400).json({ error: 'Missing translation or reference' });
      return;
    }
    const normalizedRef = reference.trim();

    if (translation.toUpperCase() === 'ASV' || translation.toUpperCase() === 'KJV') {
      const dataPath = path.resolve(process.cwd(), 'data', 'asv.json');
      const raw = fs.readFileSync(dataPath, 'utf8');
      const asv = JSON.parse(raw);
      const text = asv[normalizedRef];
      if (!text) {
        return res.status(404).json({ error: 'Reference not found in ASV data', available: Object.keys(asv).slice(0, 20) });
      }
      return res.json({ text, translation: translation.toUpperCase(), copyright: 'ASV (public domain)' });
    }

    if (['ESV', 'NKJV', 'NASB', 'NIV'].includes(translation.toUpperCase())) {
      const providerUrl = process.env.SCRIPTURE_PROVIDER_URL;
      const providerKey = process.env.SCRIPTURE_PROVIDER_KEY;
      if (!providerUrl || !providerKey) {
        return res.status(501).json({ error: 'Translation configured but provider not set. Set SCRIPTURE_PROVIDER_URL and SCRIPTURE_PROVIDER_KEY in env.' });
      }
      const url = `${providerUrl}${encodeURIComponent(normalizedRef)}`;
      const resp = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Token ${providerKey}`,
          'Accept': 'application/json'
        }
      });
      if (!resp.ok) {
        const txt = await resp.text();
        console.error('Provider error', resp.status, txt);
        return res.status(502).json({ error: 'Provider error', details: txt });
      }
      const json = await resp.json();
      if (json && json.passages && json.passages.length) {
        return res.json({ text: json.passages.join('\n\n'), translation: translation.toUpperCase(), copyright: 'See provider' });
      }
      return res.json({ text: JSON.stringify(json), translation: translation.toUpperCase(), copyright: 'See provider' });
    }

    res.status(400).json({ error: 'Unsupported translation' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
