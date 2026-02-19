import React, { useState, useEffect, useCallback } from 'react';
import { employeeApi } from '../api';
import EmployeeTable from '../components/employees/EmployeeTable';
import AddEmployeeModal from '../components/employees/AddEmployeeModal';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import styles from './Page.module.css';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await employeeApi.list();
      setEmployees(res.data);
    } catch {
      setError('Failed to load employees. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleAdd = async (data) => {
    await employeeApi.create(data);
    await fetchEmployees();
  };

  const handleDelete = async (employeeId) => {
    await employeeApi.remove(employeeId);
    setEmployees((prev) => prev.filter((e) => e.employee_id !== employeeId));
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>People</span>
          <h1 className={styles.pageTitle}>Employees</h1>
          <p className={styles.pageSubtitle}>
            {loading ? 'Loading...' : `${employees.length} total employee${employees.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Employee
        </Button>
      </div>

      {loading && <Spinner coldStart />}

      {!loading && error && (
        <div className={styles.errorBanner}>
          {error}
          <button className={styles.retryBtn} onClick={fetchEmployees}>Retry</button>
        </div>
      )}

      {!loading && !error && employees.length === 0 && (
        <EmptyState
          title="No employees yet"
          description="Add your first employee to get started with managing your team."
          action={
            <Button onClick={() => setModalOpen(true)}>Add First Employee</Button>
          }
        />
      )}

      {!loading && !error && employees.length > 0 && (
        <EmployeeTable employees={employees} onDelete={handleDelete} />
      )}

      <AddEmployeeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleAdd}
      />
    </div>
  );
}
