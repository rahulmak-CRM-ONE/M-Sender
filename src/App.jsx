import { useState } from 'react';
import * as XLSX from 'xlsx';

const sidebarPages = ['email', 'record'];

const buildGmailComposeUrl = ({ to, subject, body }) => {
  const base = 'https://mail.google.com/mail/?view=cm&fs=1&tf=1';
  const params = new URLSearchParams();
  params.set('to', to);
  params.set('su', subject);
  params.set('body', body);
  return `${base}&${params.toString()}`;
};

function App() {
  const [activePage, setActivePage] = useState('email');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState('');

  const [records, setRecords] = useState([]);
  const [companyName, setCompanyName] = useState('');
  const [recordEmail, setRecordEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('Sent');

  const handleAttachmentChange = (event) => {
    setAttachments(Array.from(event.target.files || []));
  };

  const handleClear = () => {
    setFrom('');
    setTo('');
    setSubject('');
    setBody('');
    setAttachments([]);
    setErrors([]);
    setMessage('');
  };

  const addRecord = (record) => {
    setRecords((prev) => [record, ...prev]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = [];

    if (!to.trim()) nextErrors.push('The "To" field is required.');
    if (!subject.trim()) nextErrors.push('The "Subject" field is required.');
    if (!body.trim()) nextErrors.push('The "Body" field is required.');

    setErrors(nextErrors);
    setMessage('');

    if (nextErrors.length > 0) {
      return;
    }

    const composeUrl = buildGmailComposeUrl({
      to: to.trim(),
      subject: subject.trim(),
      body: body.trim(),
    });

    const opened = window.open(composeUrl, '_blank');
    if (!opened) {
      window.location.href = composeUrl;
    }

    addRecord({
      companyName: from.trim(),
      email: to.trim(),
      phone: '',
      address: '',
      status: 'Draft created',
      date: new Date().toLocaleString(),
    });

    setMessage('Gmail opened in a new tab. Review the draft, attach files manually if needed, and click Send in Gmail. A record was saved for this draft.');
  };

  const handleAddRecord = (event) => {
    event.preventDefault();
    const nextErrors = [];

    if (!companyName.trim()) nextErrors.push('The "Company name" field is required.');
    if (!recordEmail.trim()) nextErrors.push('The "Email ID" field is required.');
    if (!phone.trim()) nextErrors.push('The "Phone number" field is required.');

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      setMessage('');
      return;
    }

    addRecord({
      companyName: companyName.trim(),
      email: recordEmail.trim(),
      phone: phone.trim(),
      address: address.trim(),
      status: status.trim() || 'Sent',
      date: new Date().toLocaleString(),
    });

    setCompanyName('');
    setRecordEmail('');
    setPhone('');
    setAddress('');
    setStatus('Sent');
    setErrors([]);
    setMessage('Record added successfully.');
  };

  const downloadRecordsExcel = () => {
    if (records.length === 0) {
      setMessage('No records are available to export.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(
      records.map((record) => ({
        'Company Name': record.companyName,
        'Email ID': record.email,
        'Phone Number': record.phone,
        Address: record.address,
        Status: record.status,
        Date: record.date,
      })),
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Records');
    const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `send-records-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const renderEmailContent = () => (
    <section className="panel">
      <div className="section-header">
        <div>
          <h2>Bulk Email</h2>
          <p>Send a Gmail draft with pre-filled recipient, subject, and body. No email is sent automatically.</p>
        </div>
      </div>

      <form className="email-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="From (reference only)"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <p className="field-note">The selected "From" address is for reference only. Gmail will send using the account currently signed into the browser.</p>

        <input
          type="email"
          placeholder="To"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />

        <textarea
          rows="8"
          placeholder="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <label className="file-label">
          Attach file(s)
          <input type="file" multiple onChange={handleAttachmentChange} />
        </label>

        {attachments.length > 0 && (
          <div className="file-name">
            <strong>Selected file(s):</strong>
            <ul>
              {attachments.map((file) => (
                <li key={file.name}>{file.name}</li>
              ))}
            </ul>
            <p className="field-note">Gmail cannot attach files automatically through a compose URL. Please attach selected files manually in Gmail.</p>
          </div>
        )}

        {errors.length > 0 && (
          <div className="validation-messages" aria-live="assertive">
            <strong>Please fix the following issues:</strong>
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="button-row">
          <button type="submit">Send</button>
          <button type="button" className="outline-button" onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>
    </section>
  );

  const renderRecordContent = () => (
    <section className="panel">
      <div className="section-header">
        <div>
          <h2>Send Records</h2>
          <p>Store recipient records and export them as an Excel file for future use.</p>
        </div>
        <button type="button" onClick={downloadRecordsExcel}>
          Export Excel
        </button>
      </div>

      <form className="email-form" onSubmit={handleAddRecord}>
        <input
          type="text"
          placeholder="Company name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email ID"
          value={recordEmail}
          onChange={(e) => setRecordEmail(e.target.value)}
        />
        <input
          type="text"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="text"
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <input
          type="text"
          placeholder="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
        {errors.length > 0 && (
          <div className="validation-messages" aria-live="assertive">
            <strong>Please fix the following issues:</strong>
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="button-row">
          <button type="submit">Add Record</button>
        </div>
      </form>

      <div className="record-grid">
        <div className="record-grid-header">
          <span>Company</span>
          <span>Email</span>
          <span>Phone</span>
          <span>Address</span>
          <span>Status</span>
          <span>Date</span>
        </div>
        {records.length === 0 ? (
          <p>No records have been added yet.</p>
        ) : (
          records.map((record, index) => (
            <div key={`${record.email}-${index}`} className="record-row">
              <span>{record.companyName || '—'}</span>
              <span>{record.email}</span>
              <span>{record.phone}</span>
              <span>{record.address}</span>
              <span>{record.status}</span>
              <span>{record.date}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );

  return (
    <div className="app-shell">
      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <span>Sales</span>
            <small>CRM Dashboard</small>
          </div>
          <div className="sidebar-section">Workspace</div>
          {sidebarPages.map((page) => (
            <button
              key={page}
              className={activePage === page ? 'active-button' : ''}
              onClick={() => {
                setActivePage(page);
                setErrors([]);
                setMessage('');
              }}
            >
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </button>
          ))}
        </aside>

        <main className="content">
          {message && <div className="alert">{message}</div>}
          {activePage === 'email' ? renderEmailContent() : renderRecordContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
