import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PassCardPVC from '../components/PassCardPVC.jsx';

export default function PrintPVC() {
  const [params] = useSearchParams();
  const ids = (params.get('ids') || '').split(',').filter(Boolean);
  const mode = params.get('mode') || 'bulk';
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((list) => setEmployees(list.filter((e) => ids.includes(String(e.id)) && e.isActive)));
  }, [ids]);

  const handlePrint = () => window.print();

  return (
    <div className="print-page">
      <div className="no-print">
        <button className="btn btn-primary" onClick={handlePrint}>Print PVC</button>
        <button className="btn" onClick={() => window.close()}>Close</button>
        <span className="muted small">PVC card printing - middle section only</span>
      </div>
      <div className={`pass-grid ${mode === 'single' ? 'print-single' : 'print-grid'}`}>
        {employees.map((e) => <PassCardPVC key={e.id} employee={e} />)}
      </div>
    </div>
  );
}
