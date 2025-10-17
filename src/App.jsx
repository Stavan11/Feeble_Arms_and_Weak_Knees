import React from 'react';
import PrayerScriptureGenerator from './components/PrayerScriptureGeneratorWithPdf';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 24 }}>
      <PrayerScriptureGenerator />
    </div>
  );
}
