import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import styles from './MarkAttendanceModal.module.css';

const INITIAL_FORM = {
  employee_id: '',
  date: new Date().toISOString().split('T')[0],
  status: 'Present',
};

export default function MarkAttendanceModal({ isOpen, onClose, onSuccess, employees }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.employee_id) errs.employee_id = 'Select an employee.';
    if (!form.date) errs.date = 'Date is required.';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      await onSuccess(form);
      setForm(INITIAL_FORM);
      setErrors({});
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to mark attendance. Please try again.';
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Mark Attendance">
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {serverError && (
          <div className={styles.serverError}>{serverError}</div>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="employee_id">Employee</label>
          <select
            id="employee_id"
            name="employee_id"
            className={`${styles.input} ${errors.employee_id ? styles.inputError : ''}`}
            value={form.employee_id}
            onChange={handleChange}
          >
            <option value="">Select an employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.employee_id}>
                {emp.full_name} ({emp.employee_id})
              </option>
            ))}
          </select>
          {errors.employee_id && <span className={styles.error}>{errors.employee_id}</span>}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="date">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              className={`${styles.input} ${errors.date ? styles.inputError : ''}`}
              value={form.date}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
            />
            {errors.date && <span className={styles.error}>{errors.date}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <div className={styles.statusGroup}>
              {['Present', 'Absent'].map((s) => (
                <label
                  key={s}
                  className={`${styles.statusOption} ${form.status === s ? styles[`status${s}`] : ''}`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    checked={form.status === s}
                    onChange={handleChange}
                    className={styles.radioHidden}
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Mark Attendance
          </Button>
        </div>
      </form>
    </Modal>
  );
}
