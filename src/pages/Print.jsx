import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PassCard from '../components/PassCard.jsx';
import { waitForImages } from '../components/LoadingImage.jsx';

export default function Print() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const ids = (params.get('ids') || '').split(',').filter(Boolean);
  const mode = params.get('mode') || 'bulk';
  const [employees, setEmployees] = useState([]);
  const [imagesReady, setImagesReady] = useState(false);
  const gridRef = useRef(null);

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((list) => setEmployees(list.filter((e) => ids.includes(String(e.id)) && e.isActive)));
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
          {imagesReady ? 'Print' : 'Loading images…'}
        </button>
        <button className="btn" onClick={() => navigate('/passes')}>Back to Passes</button>
        <span className="muted small">Printer paper size will be used automatically.</span>
      </div>
      <div ref={gridRef} className={`pass-grid ${mode === 'single' ? 'print-single' : 'print-grid'}`}>
        {employees.map((e) => <PassCard key={e.id} employee={e} />)}
      </div>
    </div>
  );
}
