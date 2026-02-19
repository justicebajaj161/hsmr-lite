import React from 'react';
import styles from './Spinner.module.css';

export default function Spinner({ size = 'md', label = 'Loading...' }) {
  return (
    <div className={styles.wrapper}>
      <div className={`${styles.spinner} ${styles[size]}`} />
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
