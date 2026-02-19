import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import styles from './AddEmployeeModal.module.css';

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'Human Resources',
  'Operations',
  'Legal',
];

const INITIAL_FORM = {
  employee_id: '',
  full_name: '',
  email: '',
  department: '',
};

export default function AddEmployeeModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.employee_id.trim()) errs.employee_id = 'Employee ID is required.';
    if (!form.full_name.trim()) errs.full_name = 'Full name is required.';
    if (!form.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.department) errs.department = 'Department is required.';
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
      const msg = err?.response?.data?.detail || 'Failed to add employee. Please try again.';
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
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Employee">
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {serverError && (
          <div className={styles.serverError}>{serverError}</div>
        )}

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="employee_id">Employee ID</label>
            <input
              id="employee_id"
              name="employee_id"
              className={`${styles.input} ${errors.employee_id ? styles.inputError : ''}`}
              value={form.employee_id}
              onChange={handleChange}
              placeholder="e.g. EMP-001"
              autoComplete="off"
            />
            {errors.employee_id && <span className={styles.error}>{errors.employee_id}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="department">Department</label>
            <select
              id="department"
              name="department"
              className={`${styles.input} ${styles.select} ${errors.department ? styles.inputError : ''}`}
              value={form.department}
              onChange={handleChange}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {errors.department && <span className={styles.error}>{errors.department}</span>}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="full_name">Full Name</label>
          <input
            id="full_name"
            name="full_name"
            className={`${styles.input} ${errors.full_name ? styles.inputError : ''}`}
            value={form.full_name}
            onChange={handleChange}
            placeholder="e.g. Jane Smith"
            autoComplete="off"
          />
          {errors.full_name && <span className={styles.error}>{errors.full_name}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
            value={form.email}
            onChange={handleChange}
            placeholder="e.g. jane.smith@company.com"
            autoComplete="off"
          />
          {errors.email && <span className={styles.error}>{errors.email}</span>}
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Add Employee
          </Button>
        </div>
      </form>
    </Modal>
  );
}
