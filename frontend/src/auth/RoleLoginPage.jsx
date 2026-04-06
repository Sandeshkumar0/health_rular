import { useState } from 'react';
import '../styles/mesys.css';

export default function RoleLoginPage({ onLogin }) {
  const [role, setRole] = useState('patient');

  return (
    <div className="role-login-shell">
      <div className="role-login-card">
        <h1>MESYS Healthcare Portal</h1>
        <p>Select your role to continue</p>

        <div className="role-options">
          <button className={`role-option ${role === 'patient' ? 'is-active' : ''}`} onClick={() => setRole('patient')}>
            Patient Login
          </button>
          <button className={`role-option ${role === 'doctor' ? 'is-active' : ''}`} onClick={() => setRole('doctor')}>
            Doctor Login
          </button>
        </div>

        <button className="role-login-btn" onClick={() => onLogin(role)}>
          Continue as {role === 'doctor' ? 'Doctor' : 'Patient'}
        </button>
      </div>
    </div>
  );
}
