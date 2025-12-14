import React, { useState } from 'react';

function App() {
  const [videoFile, setVideoFile] = useState(null);
  const [segmentDuration, setSegmentDuration] = useState(30);
  const [isUploading, setIsUploading] = useState(false);
  const [clips, setClips] = useState([]);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!videoFile) {
      setError("Choisis une vidéo d'abord.");
      return;
    }

    setIsUploading(true);
    setError('');
    setClips([]);

    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('segmentDuration', String(segmentDuration));

    try {
      const res = await fetch('http://localhost:4000/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erreur pendant l\'upload.');
      }

      const data = await res.json();
      setClips(data.clips || []);
    } catch (e) {
      console.error(e);
      setError(e.message || 'Erreur inconnue.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Mini-Remakeit 🎬</h1>
        <p style={styles.subtitle}>
          Uploade une vidéo longue, découpe-la automatiquement en clips courts et génère les sous-titres.
        </p>

        <div style={styles.formGroup}>
          <label style={styles.label}>Vidéo :</label>
          <input type="file" accept="video/*" onChange={handleFileChange} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Durée d’un clip (secondes) :</label>
          <input
            type="text"
            value={segmentDuration}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              setSegmentDuration(val === '' ? '' : parseInt(val, 10));
            }}
            style={styles.input}
            placeholder="30"
          />
        </div>

        <button
          onClick={handleUpload}
          disabled={isUploading}
          style={{
            ...styles.button,
            ...(isUploading ? styles.buttonDisabled : {})
          }}
        >
          {isUploading ? 'Traitement en cours...' : 'Générer les clips'}
        </button>

        {error && <p style={styles.error}>{error}</p>}

        {clips.length > 0 && (
          <div style={styles.clipsContainer}>
            <h2 style={styles.sectionTitle}>Clips générés</h2>
            <div style={styles.grid}>
              {clips.map((clip, index) => (
                <div key={clip.filename} style={styles.clipCard}>
                  <h3 style={styles.clipTitle}>Clip #{index + 1}</h3>
                  <p style={styles.clipMeta}>
                    Début : {clip.start.toFixed(1)}s • Durée : {clip.duration.toFixed(1)}s
                  </p>
                  <video controls style={styles.video}>
                    <source src={`http://localhost:4000${clip.url}`} type="video/mp4" />
                    {clip.subtitles && (
                      <track
                        src={`http://localhost:4000${clip.subtitles}`}
                        kind="subtitles"
                        srcLang="fr"
                        label="FR"
                        default
                      />
                    )}
                  </video>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Styles inline simples
const styles = {
  page: {
    minHeight: '100vh',
    margin: 0,
    padding: '40px 16px',
    background: '#0f172a',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  },
  card: {
    width: '100%',
    maxWidth: 900,
    background: '#020617',
    borderRadius: 20,
    padding: 24,
    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
    color: '#e5e7eb'
  },
  title: { fontSize: 28, marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#9ca3af', marginBottom: 24 },
  formGroup: { marginBottom: 16 },
  label: { display: 'block', marginBottom: 8, fontSize: 14, color: '#e5e7eb' },
  input: {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #4b5563',
    background: '#020617',
    color: '#e5e7eb',
    width: 120
  },
  button: {
    marginTop: 8,
    padding: '10px 18px',
    borderRadius: 999,
    border: 'none',
    cursor: 'pointer',
    background: 'linear-gradient(135deg, #6366f1, #ec4899)',
    color: '#f9fafb',
    fontWeight: 600,
    fontSize: 14
  },
  buttonDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  error: { marginTop: 12, color: '#f97373', fontSize: 14 },
  clipsContainer: { marginTop: 32 },
  sectionTitle: { fontSize: 20, marginBottom: 16 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: 16
  },
  clipCard: { background: '#020617', borderRadius: 16, padding: 12, border: '1px solid #1f2937' },
  clipTitle: { fontSize: 14, marginBottom: 4 },
  clipMeta: { fontSize: 12, color: '#9ca3af', marginBottom: 8 },
  video: { width: '100%', borderRadius: 12, outline: 'none' }
};

export default App;
