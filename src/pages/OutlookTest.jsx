// frontend/src/pages/OutlookTest.jsx
import React, { useEffect, useState } from 'react';

export default function OutlookTest(){
  const [email, setEmail] = useState(localStorage.getItem('outlookEmail') || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [recipients, setRecipients] = useState(''); // comma separated
  const [bulkPreview, setBulkPreview] = useState([]);

  useEffect(()=> {
    const e = localStorage.getItem('outlookEmail');
    if (e) setEmail(e);
  }, []);

  const login = () => window.location.href='http://localhost:5000/api/outlook/login';
  const logout = async () => {
    if (!email) return alert('No user logged in');
    await fetch(`http://localhost:5000/api/outlook/logout?email=${encodeURIComponent(email)}`);
    localStorage.removeItem('outlookEmail');
    setEmail('');
    alert('Logged out');
  };

  const sendSingle = async () => {
    if (!email) return alert('Login first');
    const to = prompt('Enter recipient email (single):');
    if (!to) return;
    const res = await fetch('http://localhost:5000/api/outlook/send', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ to, subject, message, email })
    });
    const json = await res.json();
    alert(JSON.stringify(json));
  };

  const sendBulk = async () => {
    if (!email) return alert('Login first');
    const list = recipients.split(',').map(s=>s.trim()).filter(Boolean);
    if (list.length === 0) return alert('Add recipients (comma separated) or upload CSV');
    const res = await fetch('http://localhost:5000/api/outlook/send-multiple', {
      method:'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ recipients: list, subject, message, email })
    });
    const json = await res.json();
    alert(JSON.stringify(json));
  };

  const onCSV = (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result;
      // simple CSV parse: each line one email or first column
      const lines = text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
      setBulkPreview(lines);
      setRecipients(lines.join(','));
    };
    reader.readAsText(file);
  };

  return (
    <div style={{padding:20, fontFamily:'Arial'}}>
      <h2>Outlook Test</h2>
      {!email ? <button onClick={login}>Login with Outlook</button> : (
        <>
          <p>Logged in as: <b>{email}</b></p>
          <button onClick={logout}>Logout</button>
          <hr />
          <h3>Send single</h3>
          <div>
            <label>Subject<br /><input value={subject} onChange={e=>setSubject(e.target.value)} style={{width:400}}/></label>
          </div>
          <div>
            <label>Message<br /><textarea value={message} onChange={e=>setMessage(e.target.value)} style={{width:400, height:120}}/></label>
          </div>
          <div style={{marginTop:10}}>
            <button onClick={sendSingle}>Send to one recipient (prompt)</button>
          </div>

          <hr />
          <h3>Bulk send</h3>
          <p>Enter comma-separated emails or upload a CSV (one email per line)</p>
          <input type="file" accept=".csv" onChange={onCSV} />
          <div>
            <textarea placeholder="a@x.com, b@y.com" value={recipients} onChange={e=>setRecipients(e.target.value)} style={{width:400, height:80}}/>
          </div>
          {bulkPreview.length>0 && <>
            <p>Preview (first 10):</p>
            <ul>{bulkPreview.slice(0,10).map((r,i)=><li key={i}>{r}</li>)}</ul>
          </>}
          <div style={{marginTop:8}}>
            <button onClick={sendBulk}>Send Bulk</button>
          </div>
        </>
      )}
    </div>
  );
}
