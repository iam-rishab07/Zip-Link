import React, { useState, useEffect } from 'react';

// Icon Helper Components (Inline SVGs for premium look & zero external dependencies)
const IconLink = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="input-icon"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
);
const IconCopy = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);
const IconCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
const IconExternal = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
);
const IconQr = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
);
const IconTrash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
);
const IconWarning = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);
const IconStats = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
);
const IconHistory = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);
const IconDownload = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
);

function App() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [activeQrCode, setActiveQrCode] = useState(null); // stores url for QR modal
  const [toasts, setToasts] = useState([]);
  const [copiedId, setCopiedId] = useState(null); // tracks inline copy states

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('ziplink_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Toast Helper
  const addToast = (type, message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // URL formatter & validator
  const cleanAndValidateUrl = (urlStr) => {
    let clean = urlStr.trim();
    if (!clean) return { valid: false, error: 'URL cannot be empty' };

    // Auto prepend https if missing schema
    if (!/^https?:\/\//i.test(clean)) {
      clean = 'https://' + clean;
    }

    try {
      new URL(clean);
      return { valid: true, url: clean };
    } catch (_) {
      return { valid: false, error: 'Invalid URL format (e.g. google.com or https://google.com)' };
    }
  };

  // Shorten Action Handler
  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');
    setShortUrl('');

    const validation = cleanAndValidateUrl(originalUrl);
    if (!validation.valid) {
      setError(validation.error);
      addToast('error', validation.error);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8080/api/v1/urls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ originalUrl: validation.url }),
      });

      if (!response.ok) {
        let errorMsg = 'An error occurred on the server.';
        try {
          const errData = await response.json();
          errorMsg = errData.message || errorMsg;
        } catch (_) { }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      setShortUrl(data.shortUrl);
      addToast('success', 'URL shortened successfully!');

      // Save to history
      const newHistoryItem = {
        id: Date.now(),
        originalUrl: data.originalUrl,
        shortUrl: data.shortUrl,
        clicks: 0,
        date: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };

      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('ziplink_history', JSON.stringify(updatedHistory));
      setOriginalUrl(''); // clear input
    } catch (err) {
      setError(err.message);
      addToast('error', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Copy Clipboard Handler
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        addToast('success', 'Copied to clipboard!');
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      })
      .catch(() => {
        addToast('error', 'Failed to copy URL.');
      });
  };

  // Delete Individual History Item
  const handleDelete = (id) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem('ziplink_history', JSON.stringify(updatedHistory));
    addToast('info', 'Link removed from history.');
  };

  // Clear All History Handler
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear your link history? This cannot be undone.')) {
      setHistory([]);
      localStorage.removeItem('ziplink_history');
      addToast('info', 'All links cleared.');
    }
  };

  // Increment Clicks (Client-side tracking for user's convenience)
  const trackClick = (id) => {
    const updatedHistory = history.map((item) => {
      if (item.id === id) {
        return { ...item, clicks: (item.clicks || 0) + 1 };
      }
      return item;
    });
    setHistory(updatedHistory);
    localStorage.setItem('ziplink_history', JSON.stringify(updatedHistory));
  };

  // Download QR Code Handler
  const handleDownloadQr = async (url, hash) => {
    try {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `ziplink-qr-${hash || 'code'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      addToast('success', 'QR Code downloaded!');
    } catch (_) {
      addToast('error', 'Failed to download QR code image.');
    }
  };

  // Calculate Statistics
  const totalLinks = history.length;
  const totalClicks = history.reduce((sum, item) => sum + (item.clicks || 0), 0);

  // Find most active link
  let mostActiveHash = '-';
  if (history.length > 0) {
    const sorted = [...history].sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
    if (sorted[0].clicks > 0) {
      // Extract hash from end of url
      const urlParts = sorted[0].shortUrl.split('/');
      mostActiveHash = '/' + urlParts[urlParts.length - 1];
    }
  }

  return (
    <>
      {/* Background neon ambient blur shapes */}
      <div className="bg-glow-container" aria-hidden="true">
        <div className="bg-glow-blob bg-glow-blob-1"></div>
        <div className="bg-glow-blob bg-glow-blob-2"></div>
        <div className="bg-glow-blob bg-glow-blob-3"></div>
      </div>

      <div className="app-container">
        {/* Header Hero Section */}
        <header className="header">
          <div className="logo-wrapper">
            <img src="/logo.png" alt="ZipLink Brand Logo" className="logo-icon" style={{ objectFit: 'cover' }} />
            <h1 className="logo-text">ZipLink</h1>
          </div>
          <p className="subtitle">
            A premium, lightning-fast URL shortener. Paste your long link below to compress, share, and track clicks dynamically.
          </p>
        </header>

        {/* Shortener Core Card */}
        <section className="glass-card shortener-box">
          <form onSubmit={handleShorten} className="shortener-form">
            <div className="input-container">
              <IconLink />
              <input
                id="url-input"
                type="text"
                className="input-field"
                placeholder="Paste your long URL here... (e.g. google.com)"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <button
              id="btn-shorten"
              type="submit"
              className="btn-shorten"
              disabled={isLoading || !originalUrl.trim()}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Shortening...
                </>
              ) : (
                'Shorten Link'
              )}
            </button>
          </form>

          {/* Inline Error display */}
          {error && (
            <div className="error-box" role="alert">
              <IconWarning />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* Success Card (Shown when URL is successfully shortened) */}
        {shortUrl && (
          <section className="glass-card success-container">
            <div className="success-card">
              <div className="success-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                <h3 className="success-title">Your ZipLink is Ready!</h3>
              </div>
              <div className="url-outputs">
                <div className="output-row">
                  <span className="output-label">Short URL</span>
                  <div className="output-value-container">
                    <span className="output-value short-url">{shortUrl}</span>
                    <button
                      id="btn-copy-success"
                      className="btn-icon-action"
                      style={{ color: copiedId === 'success-link' ? '#10b981' : '' }}
                      onClick={() => handleCopy(shortUrl, 'success-link')}
                      title="Copy Shortened URL"
                    >
                      {copiedId === 'success-link' ? <IconCheck /> : <IconCopy />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="actions-row">
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-action primary"
                  onClick={() => {
                    // find matching item in history to increment count
                    const item = history.find(h => h.shortUrl === shortUrl);
                    if (item) trackClick(item.id);
                  }}
                >
                  <IconExternal />
                  Open Link
                </a>
                <button
                  className="btn-action"
                  onClick={() => {
                    const urlParts = shortUrl.split('/');
                    const hash = urlParts[urlParts.length - 1];
                    setActiveQrCode({ url: shortUrl, hash });
                  }}
                >
                  <IconQr />
                  QR Code
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Dashboard Statistics Row */}
        <section className="stats-row">
          <div className="glass-card stat-card">
            <div className="stat-number">{totalLinks}</div>
            <div className="stat-label">Total Links</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-number">{totalClicks}</div>
            <div className="stat-label">Total Clicks</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-number">{mostActiveHash}</div>
            <div className="stat-label">Most Active Link</div>
          </div>
        </section>

        {/* History Log Section */}
        <section className="history-section">
          <div className="history-header-row">
            <h2 className="history-title">
              <IconHistory />
              My Shortened Links
            </h2>
            {history.length > 0 && (
              <button
                id="btn-clear-all"
                className="btn-clear-all"
                onClick={handleClearAll}
              >
                Clear All
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="history-empty">
              <p>No links shortened yet. Paste a URL above to get started!</p>
            </div>
          ) : (
            <div className="history-list">
              {history.map((item) => {
                const urlParts = item.shortUrl.split('/');
                const hash = urlParts[urlParts.length - 1];
                return (
                  <div key={item.id} className="glass-card history-item">
                    <div className="history-details">
                      <div className="history-original" title={item.originalUrl}>
                        {item.originalUrl}
                      </div>
                      <div className="history-short-row">
                        <a
                          href={item.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="history-short"
                          onClick={() => trackClick(item.id)}
                        >
                          {item.shortUrl}
                          <IconExternal />
                        </a>
                      </div>
                    </div>
                    <div className="history-actions">
                      <span className="btn-icon-action" style={{ cursor: 'default', fontSize: '0.85rem', width: 'auto', padding: '0 0.75rem', gap: '0.35rem' }} title="Clicks count">
                        <IconStats />
                        <strong>{item.clicks || 0}</strong>
                      </span>
                      <button
                        className="btn-icon-action"
                        style={{ color: copiedId === item.id ? '#10b981' : '' }}
                        onClick={() => handleCopy(item.shortUrl, item.id)}
                        title="Copy Link"
                      >
                        {copiedId === item.id ? <IconCheck /> : <IconCopy />}
                      </button>
                      <button
                        className="btn-icon-action"
                        onClick={() => setActiveQrCode({ url: item.shortUrl, hash })}
                        title="View QR Code"
                      >
                        <IconQr />
                      </button>
                      <button
                        className="btn-icon-action delete"
                        onClick={() => handleDelete(item.id)}
                        title="Delete Link"
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="footer">
          <p>
            ZipLink URL Shortener &copy; {new Date().getFullYear()}. Built with ❤️ By Rishi.
          </p>
        </footer>
      </div>

      {/* QR Code Modal Overlay */}
      {activeQrCode && (
        <div className="modal-overlay" onClick={() => setActiveQrCode(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveQrCode(null)} aria-label="Close modal">
              &times;
            </button>
            <h3 className="modal-title">QR Code</h3>
            <p className="modal-url">{activeQrCode.url}</p>
            <div className="qr-code-frame">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  activeQrCode.url
                )}`}
                alt={`QR Code for ${activeQrCode.url}`}
                className="qr-code-image"
              />
            </div>
            <button
              className="btn-download-qr"
              onClick={() => handleDownloadQr(activeQrCode.url, activeQrCode.hash)}
            >
              <IconDownload />
              Download QR PNG
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification Stack */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span className="toast-message">{toast.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
