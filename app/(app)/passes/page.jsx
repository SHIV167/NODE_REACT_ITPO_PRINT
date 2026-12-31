'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PassCard from '@/components/PassCard';
import Skeleton from '@/components/Skeleton';
import { waitForImages } from '@/components/LoadingImage';

function SkeletonPassCard() {
  return (
    <div className="sk-pass-card">
      <Skeleton className="sk-pass-band" />
      <Skeleton className="sk-pass-event" />
      <Skeleton className="sk-line" style={{ width: '60%' }} />
      <div className="sk-pass-row">
        <Skeleton className="sk-pass-photo" />
        <div className="sk-pass-info">
          <Skeleton className="sk-line" style={{ width: '70%' }} />
          <Skeleton className="sk-line" style={{ width: '45%' }} />
        </div>
        <Skeleton className="sk-pass-qr" />
      </div>
      <Skeleton className="sk-pass-band" style={{ height: 30 }} />
    </div>
  );
}

export default function Passes() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12); // cards per page
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/employees${search ? `?search=${encodeURIComponent(search)}` : ''}`)
      .then((r) => r.json())
      .then((list) => {
        if (Array.isArray(list)) setEmployees(list.filter((e) => e.isActive));
        else setError(list.error || 'Failed to load employees');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search]);

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const allChecked = employees.length > 0 && employees.every((e) => selected.has(e.id));

  const toggleAll = () => {
    setSelected(allChecked ? new Set() : new Set(employees.map((e) => e.id)));
  };

  const totalPages = Math.ceil(employees.length / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedEmployees = employees.slice(startIndex, endIndex);

  const print = (mode = 'bulk') => {
    if (selected.size === 0) return;
    router.push(`/print?ids=${[...selected].join(',')}&mode=${mode}`);
  };

  const downloadTemplate = async (employee) => {
    const cardEl = document.getElementById(`pass-card-${employee.id}`);
    if (!cardEl) return;
    await waitForImages(cardEl);
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(cardEl, { scale: 3, backgroundColor: '#fff', useCORS: true });
    const link = document.createElement('a');
    link.download = `${employee.employeeCode}_pass.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h2>Passes</h2>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search name, ID, mobile, email, QR token"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" disabled={selected.size === 0} onClick={() => print('bulk')}>
            Print bulk ({selected.size})
          </button>
          <button className="btn btn-outline" disabled={selected.size === 0} onClick={() => print('single')}>
            Print single
          </button>
          <button className="btn btn-outline" onClick={toggleAll}>{allChecked ? 'Clear' : 'Select all'}</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="pass-grid">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonPassCard key={i} />)}
          </div>
        ) : employees.length === 0 ? (
          <div className="alert alert-info">No active employees found.</div>
        ) : (
          <>
            <div className="pass-grid">
              {paginatedEmployees.map((e) => (
                <div className="pass-item" key={e.id}>
                  <label className="pass-check">
                    <input
                      type="checkbox"
                      checked={selected.has(e.id)}
                      onChange={() => toggle(e.id)}
                    />
                    Select
                  </label>
                  <div id={`pass-card-${e.id}`}>
                    <PassCard employee={e} />
                  </div>
                  <div className="muted small center">{e.qrToken}</div>
                  <button className="btn btn-sm btn-outline mt-1" onClick={() => downloadTemplate(e)}>
                    Download PNG
                  </button>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="btn btn-sm btn-outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
                  ← Previous
                </button>
                <span className="muted">Page {page} of {totalPages}</span>
                <button className="btn btn-sm btn-outline" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
