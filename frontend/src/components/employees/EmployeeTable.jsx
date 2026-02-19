import React, { useState } from 'react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import styles from './EmployeeTable.module.css';

export default function EmployeeTable({ employees, onDelete }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (employeeId) => {
    if (!window.confirm(`Remove employee ${employeeId}? This will also delete their attendance records.`)) return;
    setDeletingId(employeeId);
    try {
      await onDelete(employeeId);
    } finally {
      setDeletingId(null);
    }
  };

  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #10b981, #34d399)',
    'linear-gradient(135deg, #7c3aed, #a855f7)',
    'linear-gradient(135deg, #f59e0b, #fbbf24)',
    'linear-gradient(135deg, #ef4444, #f87171)',
    'linear-gradient(135deg, #3b82f6, #60a5fa)',
    'linear-gradient(135deg, #ec4899, #f472b6)',
    'linear-gradient(135deg, #14b8a6, #2dd4bf)',
  ];

  const getInitials = (name) =>
    name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();

  const getAvatarGradient = (name) => {
    const code = name.charCodeAt(0) || 0;
    return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
  };

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Employee</th>
            <th>ID</th>
            <th>Email</th>
            <th>Department</th>
            <th>Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td>
                <div className={styles.employeeCell}>
                  <div className={styles.avatar} style={{ background: getAvatarGradient(emp.full_name) }}>{getInitials(emp.full_name)}</div>
                  <span className={styles.name}>{emp.full_name}</span>
                </div>
              </td>
              <td>
                <code className={styles.code}>{emp.employee_id}</code>
              </td>
              <td className={styles.muted}>{emp.email}</td>
              <td>
                <Badge variant="primary">{emp.department}</Badge>
              </td>
              <td className={styles.muted}>
                {new Date(emp.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </td>
              <td>
                <Button
                  variant="danger"
                  size="sm"
                  loading={deletingId === emp.employee_id}
                  onClick={() => handleDelete(emp.employee_id)}
                >
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
