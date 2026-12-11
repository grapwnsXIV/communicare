
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import AccessibilityControls from './components/AccessibilityControls';
import Navigation from './components/Navigation';
import BodyPartSelector from './components/BodyPartSelector';
import SymptomSelector from './components/SymptomSelector';
import SeveritySelector from './components/SeveritySelector';

import Home from './pages/Home';
import ReviewReport from './pages/ReviewReport';
import ReportSuccess from './pages/ReportSuccess';
import ProfessionalReadout from './pages/ProfessionalReadout';
import Login from './pages/Login';
import ClinicianLogin from './pages/ClinicianLogin';


import { submitSymptomReport } from './services/api';
import './App.css';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [bodyPart, setBodyPart] = useState('');
  const [symptomType, setSymptomType] = useState('');
  const [severity, setSeverity] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [savedReport, setSavedReport] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [textSize, setTextSize] = useState(() => {
    const savedTextSize = localStorage.getItem('communicare-text-size');
    const validSizes = ['normal', 'large', 'larger'];

    return validSizes.includes(savedTextSize) ? savedTextSize : 'normal';
  });

  const [highContrast, setHighContrast] = useState(
    () => localStorage.getItem('communicare-high-contrast') === 'true'
  );

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
    document.documentElement.dataset.contrast = highContrast ? 'high' : 'normal';

    localStorage.setItem('communicare-text-size', textSize);
    localStorage.setItem('communicare-high-contrast', String(highContrast));
  }, [textSize, highContrast]);

  const currentPageByPath = {
    '/': 'home',
    '/report/where': 'where',
    '/report/what': 'what',
    '/report/severity': 'severity',
    '/report/review': 'review',
    '/report/success': 'success',
    '/clinician/login': 'login',
    '/clinician/reports': 'readout',
    '/clinician/portal-preview': 'clinician-login',
  };

  const currentPage = currentPageByPath[location.pathname] ?? 'home';

  function openClinicianPortal() {
    navigate(isAuthenticated ? '/clinician/reports' : '/clinician/login');
  }

  function goHome() {
    if (isSubmitting) return;
    navigate('/');
  }

  function startReport() {
    setBodyPart('');
    setSymptomType('');
    setSeverity('');
    setSubmitError('');
    setSavedReport(null);
    navigate('/report/where');
  }

  function continueFromWhere() {
    if (bodyPart) {
      navigate('/report/what');
    }
  }

  function continueFromWhat() {
    if (symptomType) {
      navigate('/report/severity');
    }
  }

  function continueFromSeverity() {
    if (severity) {
      navigate('/report/review');
    }
  }

  // Submit the finished report to Express.
  async function handleSubmitReport() {
    if (!bodyPart || !symptomType || !severity || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const report = {
        bodyPart,
        symptomType,
        severity
      };

      const result = await submitSymptomReport(report);

      if (!result.report) {
        throw new Error('Server did not return the saved report');
      }
      setSavedReport(result.report);
      navigate('/report/success');

    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to submit report'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

    // Sets authentication to true
  function handleLoginSuccess() {
    setIsAuthenticated(true);
    navigate('/clinician/reports');
  }

  // Cancels login attempt, returns to home
  function handleLoginCancel() {
    navigate('/');
  }

  function handleLogout() {
  setIsAuthenticated(false);
  navigate('/');
}

  return (
      <div className={`app-shell${highContrast ? " high-contrast" : ""}`}>
        <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

    <Navigation
      currentPage={currentPage}
      onHome={goHome}
      onClinicianPortal={openClinicianPortal}
      isAuthenticated={isAuthenticated}
      onLogout={handleLogout}
    />

     <AccessibilityControls
        textSize={textSize}
        onTextSizeChange={setTextSize}
        highContrast={highContrast}
        onHighContrastChange={setHighContrast}
      />

      <main id="main-content" className="app-content">
           <Routes>
          <Route
            path="/"
            element={
              <Home
                onStart={startReport}
                onOpenReadout={openClinicianPortal}
              />
            }
          />

          <Route
            path="/report/where"
            element={
              <BodyPartSelector
                selected={bodyPart}
                onSelect={setBodyPart}
                onNext={continueFromWhere}
              />
            }
          />

          <Route
            path="/report/what"
            element={
              <SymptomSelector
                selected={symptomType}
                onSelect={setSymptomType}
                onNext={continueFromWhat}
                onBack={() => navigate('/report/where')}
              />
            }
          />

          <Route
            path="/report/severity"
            element={
              <SeveritySelector
                selected={severity}
                onSelect={setSeverity}
                onNext={continueFromSeverity}
                onBack={() => navigate('/report/what')}
              />
            }
          />

          <Route
            path="/report/review"
            element={
              <>
                <ReviewReport
                  report={{ bodyPart, symptomType, severity }}
                  onBack={() => navigate('/report/severity')}
                  onSubmit={handleSubmitReport}
                  isSubmitting={isSubmitting}
                />

                {submitError && (
                  <p role="alert" className="submit-error">
                    {submitError}
                  </p>
                )}
              </>
            }
          />

          <Route
            path="/report/success"
            element={
              <ReportSuccess
                report={savedReport}
                onHome={goHome}
              />
            }
          />

          <Route
            path="/clinician/login"
            element={
              <Login
                onLoginSuccess={handleLoginSuccess}
                onCancel={handleLoginCancel}
              />
            }
          />

          <Route
            path="/clinician/reports"
            element={
              isAuthenticated
                ? <ProfessionalReadout />
                : <Navigate to="/clinician/login" replace />
            }
          />

          <Route
            path="/clinician/portal-preview"
            element={
              <ClinicianLogin
                onPreviewReports={openClinicianPortal}
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;