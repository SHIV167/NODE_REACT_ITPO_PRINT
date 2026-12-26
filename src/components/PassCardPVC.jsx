import LoadingImage from './LoadingImage.jsx';

export default function PassCardPVC({ employee }) {
  return (
    <div className="pass-card-pvc">
      <div className="pass-person-section">
        <div className="pass-photo">
          {employee.photoPath ? (
            <LoadingImage src={employee.photoPath} alt="" />
          ) : (
            <div className="pass-photo-placeholder">{employee.fullName?.[0] ?? '?'}</div>
          )}
        </div>
        <div className="pass-person-info">
          <div className="pass-name">{employee.fullName}</div>
          <div className="pass-company">{employee.company || employee.designation}</div>
        </div>
        <div className="pass-qr-section">
          <img src={employee.qrDataUrl} alt="QR" />
          <div className="pass-qr-code">{employee.qrToken}</div>
        </div>
      </div>
    </div>
  );
}
