'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import LoadingImage from '@/components/LoadingImage';
import Skeleton from '@/components/Skeleton';

export default function VerifyResult({ params }) {
  const token = params.token;
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.verify(token).then(setResult).catch((e) => setError(e.message));
  }, [token]);

  if (error) return <div className="alert alert-error">{error}</div>;

  if (!result) {
    return (
      <div className="sk-verify">
        <Skeleton className="sk-line" style={{ width: 180, height: 26, margin: '0 auto 16px' }} />
        <div className="card sk-verify-card">
          <Skeleton className="sk-badge" style={{ width: 200, height: 30 }} />
          <Skeleton style={{ width: 120, height: 120, borderRadius: 8 }} />
          <Skeleton className="sk-line" style={{ width: '50%' }} />
          {Array.from({ length: 6 }).map((_, i) => (
            <div className="sk-table-row" key={i} style={{ width: '100%', justifyContent: 'space-between' }}>
              <Skeleton style={{ width: '30%' }} />
              <Skeleton style={{ width: '45%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const emp = result.employee;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => router.push('/verify')}>
          ← Back to Verify
        </button>
        <h2>Verification Result</h2>
      </div>
      <div className="card verify-card">
        <div className={`verdict ${result.valid ? 'verdict-ok' : 'verdict-bad'}`}>
          {result.valid ? '✔ Valid pass' : '✘ Invalid pass'}
        </div>
        {emp ? (
          <>
            {emp.photoPath && <LoadingImage className="photo-lg" src={emp.photoPath} alt="" />}
            <h3>{emp.fullName}</h3>
            <table className="verify-table">
              <tbody>
                <tr><th>Employee ID</th><td>{emp.employeeCode}</td></tr>
                <tr><th>Designation</th><td>{emp.designation}</td></tr>
                {emp.company && <tr><th>Company</th><td>{emp.company}</td></tr>}
                {emp.email && <tr><th>Email</th><td>{emp.email}</td></tr>}
                <tr><th>Mobile</th><td>{emp.mobile}</td></tr>
                <tr><th>QR Token</th><td><code>{emp.qrToken}</code></td></tr>
                <tr><th>Status</th><td>{emp.isActive ? 'Active' : 'Inactive'}</td></tr>
                <tr><th>Validity</th><td>13-11-2026 to 28-11-2026</td></tr>
                <tr><th>Event</th><td>45th IITF, Bharat Mandapam, New Delhi</td></tr>
              </tbody>
            </table>
          </>
        ) : (
          <p className="muted">No employee found for token <code>{result.token}</code>.</p>
        )}
        <hr />
        <p className="muted small">Token: <code>{result.token}</code></p>
      </div>
      <div className="center mt-3">
        <Link className="btn btn-outline" href="/verify">Verify another</Link>
        <Link className="btn" href="/">Dashboard</Link>
      </div>
    </div>
  );
}
