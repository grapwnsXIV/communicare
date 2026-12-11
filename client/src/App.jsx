
import { useEffect, useState } from 'react';
import AccessibilityControls from './components/AccessibilityControls';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import BodyPartSelector from './components/BodyPartSelector';
import SymptomSelector from './components/SymptomSelector';
import SeveritySelector from './components/SeveritySelector';
import ReviewReport from './pages/ReviewReport';
import ReportSuccess from './pages/ReportSuccess';
import ProfessionalReadout from './pages/ProfessionalReadout';

import Login from './pages/Login';
import ClinicianLogin from './pages/ClinicianLogin';


import { submitSymptomReport } from './services/api';

import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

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

  function goHome() {
    if (isSubmitting) return;

    setCurrentPage('home');
  }

  function startReport() {
    setBodyPart('');
    setSymptomType('');
    setSeverity('');
    setSubmitError('');
    setSavedReport(null);
    setCurrentPage('where');
  }

  function continueFromWhere() {
    if (bodyPart) {
      setCurrentPage('what');
    }
  }

  function continueFromWhat() {
    if (symptomType) {
      setCurrentPage('severity');
    }
  }

  function continueFromSeverity() {
    if (severity) {
      setCurrentPage('review');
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
      setCurrentPage('success');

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
    setCurrentPage('readout');
  }

  // Cancels login attempt, returns to home
  function handleLoginCancel() {
    setCurrentPage('home');
  }

  return (
      <div className={`app-shell${highContrast ? " high-contrast" : ""}`}>
        <a className="skip-link" href="#main-content">
        Skip to main content
      </a>      
      

      <Navigation
        currentPage={currentPage}
        onHome={goHome}
        onClinicianPortal={() =>
          setCurrentPage(isAuthenticated ? 'readout' : 'login')
        }
      />

     <AccessibilityControls
        textSize={textSize}
        onTextSizeChange={setTextSize}
        highContrast={highContrast}
        onHighContrastChange={setHighContrast}
      />

      <main id="main-content" className="app-content">
        {currentPage === 'home' && (
        <Home
          onStart={startReport}
          onOpenReadout={() => setCurrentPage(isAuthenticated ? 'readout' : 'login')}
        />
        )}

        {currentPage === 'clinician-login' && (
          <ClinicianLogin
            onPreviewReports={() => setCurrentPage('readout')}
          />
        )}
        {currentPage === 'readout' && <ProfessionalReadout />}

        {currentPage === 'login' && (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onCancel={handleLoginCancel}
          />
        )}

        {currentPage === 'where' && (
          <BodyPartSelector
            selected={bodyPart}
            onSelect={setBodyPart}
            onNext={continueFromWhere}
          />
        )}

        {currentPage === 'what' && (
          <SymptomSelector
            selected={symptomType}
            onSelect={setSymptomType}
            onNext={continueFromWhat}
            onBack={() => setCurrentPage('where')}
          />
        )}

        {currentPage === 'severity' && (
          <SeveritySelector
            selected={severity}
            onSelect={setSeverity}
            onNext={continueFromSeverity}
            onBack={() => setCurrentPage('what')}
          />
        )}

        {currentPage === 'review' && (
          <>
            <ReviewReport
              report={{ bodyPart, symptomType, severity }}
              onBack={() => setCurrentPage('severity')}
              onSubmit={handleSubmitReport}
              isSubmitting={isSubmitting}
            />

            {submitError && (
              <p role="alert" className="submit-error">
                {submitError}
              </p>
            )}
          </>
        )}

        {currentPage === 'success' && (
          <ReportSuccess 
            report={savedReport}
            onHome={goHome}
             />
        )}
      </main>
    </div>
  );
}

export default App;