'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import PassCardPVC from '@/components/PassCardPVC';
import { waitForImages } from '@/components/LoadingImage';

export default function PrintPVC({ searchParams }) {
  const ids = (searchParams.ids || '').split(',').filter(Boolean);
  const mode = searchParams.mode || 'bulk';
  const router = useRouter();
  const [employees, setEmployees] = useState([]);
  const [imagesReady, setImagesReady] = useState(false);
  const gridRef = useRef(null);

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((list) => setEmployees(Array.isArray(list) ? list.filter((e) => ids.includes(String(e.id)) && e.isActive) : []));
  }, [ids]);

  useEffect(() => {
    if (!employees.length || !gridRef.current) return;
    let cancelled = false;
    waitForImages(gridRef.current).then(() => {
      if (!cancelled) setImagesReady(true);
    });
    return () => { cancelled = true; };
  }, [employees]);

  const handlePrint = async () => {
    if (gridRef.current) await waitForImages(gridRef.current);
    window.print();
  };

  return (
    <div className="print-page">
      <div className="no-print">
        <button className="btn btn-primary" onClick={handlePrint} disabled={!imagesReady}>
          {imagesReady ? 'Print PVC' : 'Loading images…'}
        </button>
        <button className="btn" onClick={() => router.push('/passes')}>Back to Passes</button>
        <span className="muted small">PVC card printing - middle section only</span>
      </div>
      <div ref={gridRef} className={`pass-grid ${mode === 'single' ? 'print-single' : 'print-grid'}`}>
        {employees.map((e) => <PassCardPVC key={e.id} employee={e} />)}
      </div>
    </div>
  );
}
