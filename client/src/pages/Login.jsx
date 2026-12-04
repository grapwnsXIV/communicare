import { useState } from 'react';

import { loginClinician, createClinician } from '../services/api';

function Login({ onLoginSuccess, onCancel }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isLogin = mode === 'login';

  async function handleSubmit(event) {
    event.preventDefault();

    if (!username || !password || isBusy) return;

    setIsBusy(true);
    setError('');
    setNotice('');

    try {
      if (isLogin) {
        await loginClinician(username, password);
        setPassword('');
        onLoginSuccess();
      } else {
        await createClinician(username, password);
        setNotice('Clinician created. You may now log in.');
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsBusy(false);
    }
  }

  function toggleMode() {
    setMode(isLogin ? 'create' : 'login');
    setError('');
    setNotice('');
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h2>{isLogin ? 'Clinician Login' : 'Create a New Clinician Account'}</h2>

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      {error && (
        <p role="alert" className="login-error">
          {error}
        </p>
      )}

      {notice && <p className="login-notice">{notice}</p>}

      <button type="submit" disabled={isBusy || !username || !password}>
        {isBusy ? 'Please wait...' : isLogin ? 'Log in' : 'Create clinician'}
      </button>

      <button className="secondary-button" onClick={toggleMode} disabled={isBusy}>
        {isLogin ? 'Create a clinician account' : 'Login'}
      </button>

      <button className="secondary-button" onClick={onCancel} disabled={isBusy}>
        Cancel
      </button>
    </form>
  );
}

export default Login;