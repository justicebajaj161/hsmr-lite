import React, { useState, useEffect } from 'react';
import styles from './Spinner.module.css';

export default function Spinner({ size = 'md', label = 'Loading...', coldStart = false }) {
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    if (!coldStart) return;
    const timer = setTimeout(() => setShowNotice(true), 8000);
    return () => clearTimeout(timer);
  }, [coldStart]);

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.spinner} ${styles[size]}`} />
      {label && <span className={styles.label}>{label}</span>}

      {coldStart && showNotice && (
        <div className={styles.coldNotice}>
          <div className={styles.noticeIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <div className={styles.noticeContent}>
            <p className={styles.noticeTitle}>Server is Waking Up</p>
            <p className={styles.noticeText}>
              The backend is hosted on Render's free tier, which automatically spins down after inactivity.
              It's starting back up now — this can take up to <strong>2 minutes</strong>.
              Once it's ready, everything will run fast and smoothly.
            </p>
            <div className={styles.noticeDots}>
              <span /><span /><span />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
