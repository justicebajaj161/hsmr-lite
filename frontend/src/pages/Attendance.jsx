import React, { useState, useEffect, useCallback } from 'react';
import { attendanceApi, employeeApi } from '../api';
import AttendanceTable from '../components/attendance/AttendanceTable';
import MarkAttendanceModal from '../components/attendance/MarkAttendanceModal';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import styles from './Page.module.css';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [attRes, empRes] = await Promise.all([
        attendanceApi.list(dateFilter || undefined),
        employeeApi.list(),
      ]);
      setRecords(attRes.data);
      setEmployees(empRes.data);
    } catch {
      setError('Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMark = async (data) => {
    await attendanceApi.mark(data);
    await fetchData();
  };

  const filteredRecords = employeeFilter
    ? records.filter((r) => r.employee_id === employeeFilter)
    : records;

  const presentCount = filteredRecords.filter((r) => r.status === 'Present').length;
  const absentCount = filteredRecords.filter((r) => r.status === 'Absent').length;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Records</span>
          <h1 className={styles.pageTitle}>Attendance</h1>
          <p className={styles.pageSubtitle}>
            {loading
              ? 'Loading...'
              : `${filteredRecords.length} record${filteredRecords.length !== 1 ? 's' : ''} — ${presentCount} present, ${absentCount} absent`}
          </p>
        </div>
        <div className={styles.headerActions}>
          {employees.length > 0 && (
            <div className={styles.filterGroup}>
              <select
                className={styles.dateInput}
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
                title="Filter by employee"
              >
                <option value="">All employees</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.employee_id}>
                    {emp.full_name}
                  </option>
                ))}
              </select>
              {employeeFilter && (
                <button className={styles.clearFilter} onClick={() => setEmployeeFilter('')} title="Clear filter">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          )}
          <div className={styles.filterGroup}>
            <input
              type="date"
              className={styles.dateInput}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              title="Filter by date"
            />
            {dateFilter && (
              <button className={styles.clearFilter} onClick={() => setDateFilter('')} title="Clear filter">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Mark Attendance
          </Button>
        </div>
      </div>

      {loading && <Spinner coldStart />}

      {!loading && error && (
        <div className={styles.errorBanner}>
          {error}
          <button className={styles.retryBtn} onClick={fetchData}>Retry</button>
        </div>
      )}

      {!loading && !error && filteredRecords.length === 0 && (
        <EmptyState
          title={
            employeeFilter && dateFilter
              ? 'No records for this employee on this date'
              : employeeFilter
              ? 'No records for this employee'
              : dateFilter
              ? 'No records for this date'
              : 'No attendance records yet'
          }
          description={
            employeeFilter || dateFilter
              ? 'Try adjusting or clearing the filters.'
              : 'Mark attendance for your employees to start tracking.'
          }
          action={
            !employeeFilter && !dateFilter && employees.length > 0 ? (
              <Button onClick={() => setModalOpen(true)}>Mark First Attendance</Button>
            ) : null
          }
        />
      )}

      {!loading && !error && filteredRecords.length > 0 && (
        <AttendanceTable records={filteredRecords} />
      )}

      <MarkAttendanceModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleMark}
        employees={employees}
      />
    </div>
  );
}
