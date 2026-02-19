import React from 'react';
import Badge from '../ui/Badge';
import styles from './AttendanceTable.module.css';

export default function AttendanceTable({ records }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Employee</th>
            <th>ID</th>
            <th>Department</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((rec) => (
            <tr key={rec.id}>
              <td className={styles.name}>{rec.full_name || rec.employee_id}</td>
              <td>
                <code className={styles.code}>{rec.employee_id}</code>
              </td>
              <td className={styles.muted}>{rec.department || '—'}</td>
              <td className={styles.muted}>
                {new Date(rec.date + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </td>
              <td>
                <Badge variant={rec.status === 'Present' ? 'success' : 'danger'}>
                  {rec.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
