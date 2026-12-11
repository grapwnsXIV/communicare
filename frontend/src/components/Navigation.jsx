
import logo from '../assets/communicare-logo-cropped.png';

function Navigation({
  currentPage,
  onHome,
  onClinicianPortal,
  isAuthenticated,
  onLogout
}) {
  const homeIsActive = currentPage === 'home';

  const clinicianIsActive =
    currentPage === 'login' ||
    currentPage === 'clinician-login' ||
    currentPage === 'readout';

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand"
          onClick={onHome}
          aria-label="Communicare home"
        >
          <img
            src={logo}
            alt=""
            className="navbar-logo"
          />
          <span>Communicare</span>
        </button>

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

      {isAuthenticated ? (
        <button
          type="button"
          onClick={onLogout}
          className="clinician-login"
        >
          Log out
        </button>
      ) : (
        <button
          type="button"
          onClick={onClinicianPortal}
          className={`clinician-login${clinicianIsActive ? ' active' : ''}`}
          aria-current={clinicianIsActive ? 'page' : undefined}
        >
          Clinician Login ↗
        </button>
      )}
      </div>
    </header>
  );
}

export default Navigation;
