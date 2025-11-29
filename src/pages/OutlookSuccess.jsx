// src/pages/OutlookSuccess.jsx
import { useEffect } from 'react';

export default function OutlookSuccess(){
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const email = p.get('email');
    if (email) {
      localStorage.setItem('outlookEmail', email);
    }
    // go to dashboard
    window.location.href = '/outlook-dashboard';
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="p-6 bg-white rounded shadow">
        <p>Completing login... you will be redirected shortly.</p>
      </div>
    </div>
  );
}
