function Navigation({ currentPage, onHome, onClinicianPortal }) {
  const homeIsActive = currentPage === 'home';
  const clinicianIsActive =
    currentPage === 'clinician-login' || currentPage === 'readout';

  return (
    <header className="site-header">
      <div className="header-inner">
        <strong>Communicare</strong>

        <nav className="main-nav" aria-label="Main navigation">
          <button
            type="button"
            onClick={onHome}
            className={`nav-link${homeIsActive ? ' active' : ''}`}
            aria-current={homeIsActive ? 'page' : undefined}
          >
            Home
          </button>
        </nav>

        <button
          type="button"
          onClick={onClinicianPortal}
          className={`clinician-login${clinicianIsActive ? ' active' : ''}`}
          aria-current={clinicianIsActive ? 'page' : undefined}
        >
          Clinician Login ↗
        </button>
      </div>
    </header>
  );
}

export default Navigation;