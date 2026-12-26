import LoadingImage from './LoadingImage.jsx';

export default function PassCard({ employee }) {
  return (
    <div className="pass-card">
      {/* Top gold band */}
      <div className="pass-top-band">
        <div className="pass-top-left">
          <div className="pass-45th">45TH</div>
          <div className="pass-iitf-logo">
            <div className="iitf-globe"></div>
            <div className="iitf-text">ITF</div>
          </div>
        </div>
        <div className="pass-top-right">
          <div className="pass-organiser">Organiser</div>
          <div className="pass-itpo-logo">
            <div className="itpo-box">ITPO</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pass-content">
        {/* Event section - blue box around text */}
        <div className="pass-event-section">
          <div className="pass-event-box">
            <div className="pass-vikas">VIKAS <span className="aur">aur</span> VIRASAT</div>
            <div className="pass-development">Development & Heritage</div>
            <div className="pass-dates">
              <span className="dates-text">13-27 November </span>
              <span className="year-text">2026</span>
            </div>
            <div className="pass-venue">Bharat Mandapam, New Delhi</div>
          </div>
        </div>

        {/* States - golden-yellow background */}
        <div className="pass-states">
          <div className="pass-state-row">
            <span className="pass-state-label">PARTNER STATES</span>
            <span className="pass-state-names">BIHAR, MAHARASHTRA, RAJASTHAN &amp; UTTAR PRADESH</span>
          </div>
          <div className="pass-state-row">
            <span className="pass-state-label">FOCUS STATES</span>
            <span className="pass-state-names">ASSAM, DELHI, JHARKHAND &amp; WEST BENGAL</span>
          </div>
        </div>

        <div className="pass-divider"></div>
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

      {/* Bottom gold band */}
      <div className="pass-bottom-band">
        <div className="pass-validity">Validity: 13-11-2026 to 28-11-2026</div>
        <div className="pass-status">ON DUTY</div>
      </div>
    </div>
  );
}
