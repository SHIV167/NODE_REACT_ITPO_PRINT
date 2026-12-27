import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Skeleton from '../components/Skeleton.jsx';

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({
    employeeCode: '', fullName: '', mobile: '', designation: '', email: '', company: '', isActive: true,
  });
  const [photo, setPhoto] = useState(null);
  const [currentPhoto, setCurrentPhoto] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingEmp, setLoadingEmp] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    fetch(`/api/employees`).then((r) => r.json()).then((list) => {
      const emp = list.find((e) => e.id === Number(id));
      if (emp) {
        setForm({
          employeeCode: emp.employeeCode,
          fullName: emp.fullName,
          mobile: emp.mobile,
          designation: emp.designation,
          email: emp.email || '',
          company: emp.company || '',
          isActive: emp.isActive,
        });
        setCurrentPhoto(emp.photoPath);
      }
    }).finally(() => setLoadingEmp(false));
  }, [id, isEdit]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (photo) fd.append('photograph', photo);
    try {
      await api.saveEmployee(isEdit ? id : null, fd);
      navigate('/employees');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => navigate('/employees')}>
          ← Back to Employees
        </button>
        <h2>{isEdit ? 'Edit employee' : 'Add employee'}</h2>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loadingEmp ? (
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="sk-line" style={{ width: '35%', marginBottom: 8 }} />
                <Skeleton className="sk-line" style={{ height: 40 }} />
              </div>
            ))}
          </div>
          <Skeleton className="sk-line" style={{ width: '30%', marginBottom: 8 }} />
          <Skeleton className="sk-thumb-lg" style={{ width: 100, height: 100, borderRadius: 8 }} />
          <Skeleton className="sk-line" style={{ width: 220, height: 40, borderRadius: 10 }} />
        </div>
      ) : (
      <form onSubmit={submit} encType="multipart/form-data" className="card">
        <div className="form-grid">
          <div className="form-group">
            <label>Employee ID</label>
            <input required value={form.employeeCode} onChange={set('employeeCode')} />
          </div>
          <div className="form-group">
            <label>Full name</label>
            <input required value={form.fullName} onChange={set('fullName')} />
          </div>
          <div className="form-group">
            <label>Mobile number</label>
            <input required value={form.mobile} onChange={set('mobile')} />
          </div>
          <div className="form-group">
            <label>Designation</label>
            <input required value={form.designation} onChange={set('designation')} />
          </div>
          <div className="form-group">
            <label>Email (optional)</label>
            <input type="email" value={form.email} onChange={set('email')} />
          </div>
          <div className="form-group">
            <label>Company (optional)</label>
            <input value={form.company} onChange={set('company')} />
          </div>
        </div>
        {isEdit && (
          <div className="form-group">
            <label className="check">
              <input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active
            </label>
          </div>
        )}
        <div className="form-group">
          {currentPhoto && (
            <div className="mb-2">
              <img className="thumb-lg" src={currentPhoto} alt="Current" />
              <div className="muted small">Current photo</div>
            </div>
          )}
          <label>Photograph {isEdit ? '(replace, optional)' : ''}</label>
          <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0] || null)} />
          <div className="muted small">JPG, PNG or WebP, max 5 MB.</div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Cancel</button>
        </div>
      </form>
      )}
    </div>
  );
}
