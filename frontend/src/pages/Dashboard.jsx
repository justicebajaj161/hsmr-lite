import React, { useState, useEffect, useCallback } from 'react';
import { dashboardApi } from '../api';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import styles from './Dashboard.module.css';

function StatCard({ label, value, subLabel, accent }) {
  return (
    <div className={`${styles.statCard} ${accent ? styles[accent] : ''}`}>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
      {subLabel && <span className={styles.statSub}>{subLabel}</span>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardApi.summary();
      setData(res.data);
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.date}>{today}</p>
        </div>
        <button className={styles.refreshBtn} onClick={fetchSummary} title="Refresh">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>

      {loading && <Spinner />}

      {!loading && error && (
        <div className={styles.errorBanner}>
          {error}
          <button className={styles.retryBtn} onClick={fetchSummary}>Retry</button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className={styles.statsGrid}>
            <StatCard
              label="Total Employees"
              value={data.total_employees}
              subLabel="Registered"
            />
            <StatCard
              label="Present Today"
              value={data.present_today}
              subLabel="Marked present"
              accent="accentSuccess"
            />
            <StatCard
              label="Absent Today"
              value={data.absent_today}
              subLabel="Marked absent"
              accent="accentDanger"
            />
            <StatCard
              label="Not Marked"
              value={data.not_marked_today}
              subLabel="No record today"
              accent="accentWarning"
            />
          </div>

          {data.top_attendees && data.top_attendees.length > 0 && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Top Attendees</h2>
              <p className={styles.sectionSub}>Employees with the most present days</p>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Days Present</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.top_attendees.map((emp, idx) => (
                      <tr key={emp.employee_id}>
                        <td className={styles.rank}>#{idx + 1}</td>
                        <td>
                          <div className={styles.empCell}>
                            <div className={styles.avatar}>
                              {emp.full_name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
                            </div>
                            <div>
                              <div className={styles.empName}>{emp.full_name}</div>
                              <div className={styles.empId}>{emp.employee_id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge variant="primary">{emp.department}</Badge>
                        </td>
                        <td>
                          <Badge variant="success">{emp.total_present} days</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(!data.top_attendees || data.top_attendees.length === 0) && (
            <div className={styles.section}>
              <div className={styles.emptyHint}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="2" />
                </svg>
                <p>Attendance data will appear here once records are marked.</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
