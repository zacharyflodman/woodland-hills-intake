import React, { useMemo, useState } from 'react';

const requestTypes = [
  'Maintenance Request',
  'Inventory Request',
  'Ops / Safety / Suggestions',
  'Upload Photos or Videos',
  'View Upcoming Events',
];

const inventoryLocations = ['Pro Shop', 'Bar', 'Maintenance', 'Range', 'Other'];
const urgencyOptions = ['Low', 'Medium', 'High', 'Urgent'];

const sampleRequests = [
  {
    id: 1001,
    formType: 'Inventory Request',
    name: 'Jake',
    location: 'Bar',
    item: 'Coors Light bottles',
    urgency: 'High',
    notes: 'Down to the last partial case for the week.',
    status: 'Submitted',
    createdAt: '2026-04-14 8:10 AM',
  },
  {
    id: 1002,
    formType: 'Maintenance Request',
    name: 'Mark',
    location: 'Maintenance',
    item: 'Fairway mower hydraulic leak',
    urgency: 'Urgent',
    notes: 'Noticed near #6 fairway this morning.',
    status: 'Approved',
    createdAt: '2026-04-14 7:35 AM',
  },
  {
    id: 1003,
    formType: 'Ops / Safety / Suggestions',
    name: 'Front Counter',
    location: 'Pro Shop',
    item: 'Receipt paper rolls running low',
    urgency: 'Medium',
    notes: 'Need backup for the weekend.',
    status: 'Ordered',
    createdAt: '2026-04-13 4:20 PM',
  },
];

const statuses = ['Submitted', 'Approved', 'Ordered', 'Completed'];

function submitToGoogleForm(actionUrl, entries) {
  if (!actionUrl) {
    return false;
  }

  const formData = new FormData();
  Object.entries(entries).forEach(([key, value]) => {
    formData.append(key, value ?? '');
  });

  fetch(actionUrl, {
    method: 'POST',
    mode: 'no-cors',
    body: formData,
  }).catch((error) => {
    console.error('Google Form submission failed:', error);
  });

  return true;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [currentForm, setCurrentForm] = useState('Inventory Request');
  const [requests, setRequests] = useState(sampleRequests);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [message, setMessage] = useState('');

  const [inventoryForm, setInventoryForm] = useState({
    name: '',
    location: '',
    item: '',
    urgency: '',
    notes: '',
  });

  const [genericForm, setGenericForm] = useState({
    name: '',
    item: '',
    urgency: 'Medium',
    notes: '',
  });

  const formConfig = {
    inventory: {
      actionUrl: '',
      entries: {
        name: 'entry.1111111111',
        location: 'entry.2222222222',
        item: 'entry.3333333333',
        urgency: 'entry.4444444444',
        notes: 'entry.5555555555',
      },
    },
    maintenance: {
      actionUrl: '',
      entries: {
        name: 'entry.1111111111',
        item: 'entry.2222222222',
        urgency: 'entry.3333333333',
        notes: 'entry.4444444444',
      },
    },
    ops: {
      actionUrl: '',
      entries: {
        name: 'entry.1111111111',
        item: 'entry.2222222222',
        urgency: 'entry.3333333333',
        notes: 'entry.4444444444',
      },
    },
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const text = [request.formType, request.name, request.location, request.item, request.notes]
        .join(' ')
        .toLowerCase();
      const searchMatch = text.includes(search.toLowerCase());
      const statusMatch = statusFilter === 'All' || request.status === statusFilter;
      return searchMatch && statusMatch;
    });
  }, [requests, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: requests.length,
      open: requests.filter((request) => request.status !== 'Completed').length,
      urgent: requests.filter((request) => request.urgency === 'High' || request.urgency === 'Urgent').length,
      completed: requests.filter((request) => request.status === 'Completed').length,
    };
  }, [requests]);

  const addRequest = (payload) => {
    const nextId = Math.max(...requests.map((request) => request.id)) + 1;
    const nextRequest = {
      id: nextId,
      status: 'Submitted',
      createdAt: new Date().toLocaleString(),
      ...payload,
    };
    setRequests((current) => [nextRequest, ...current]);
    setActiveTab('manage');
    setMessage('Request submitted. Once you connect the Google Forms URLs and entry IDs, this will also push into your live forms.');
  };

  const handleInventorySubmit = (event) => {
    event.preventDefault();
    if (!inventoryForm.name || !inventoryForm.location || !inventoryForm.item) {
      setMessage('Please complete the required inventory fields.');
      return;
    }

    addRequest({
      formType: 'Inventory Request',
      name: inventoryForm.name,
      location: inventoryForm.location,
      item: inventoryForm.item,
      urgency: inventoryForm.urgency || 'Medium',
      notes: inventoryForm.notes,
    });

    submitToGoogleForm(formConfig.inventory.actionUrl, {
      [formConfig.inventory.entries.name]: inventoryForm.name,
      [formConfig.inventory.entries.location]: inventoryForm.location,
      [formConfig.inventory.entries.item]: inventoryForm.item,
      [formConfig.inventory.entries.urgency]: inventoryForm.urgency || 'Medium',
      [formConfig.inventory.entries.notes]: inventoryForm.notes,
    });

    setInventoryForm({ name: '', location: '', item: '', urgency: '', notes: '' });
  };

  const handleGenericSubmit = (event) => {
    event.preventDefault();
    if (!genericForm.name || !genericForm.item) {
      setMessage('Please complete the required fields.');
      return;
    }

    const key = currentForm === 'Maintenance Request' ? 'maintenance' : 'ops';

    addRequest({
      formType: currentForm,
      name: genericForm.name,
      location: currentForm === 'Maintenance Request' ? 'Maintenance' : 'Operations',
      item: genericForm.item,
      urgency: genericForm.urgency,
      notes: genericForm.notes,
    });

    submitToGoogleForm(formConfig[key].actionUrl, {
      [formConfig[key].entries.name]: genericForm.name,
      [formConfig[key].entries.item]: genericForm.item,
      [formConfig[key].entries.urgency]: genericForm.urgency,
      [formConfig[key].entries.notes]: genericForm.notes,
    });

    setGenericForm({ name: '', item: '', urgency: 'Medium', notes: '' });
  };

  const updateStatus = (id, nextStatus) => {
    setRequests((current) =>
      current.map((request) => (request.id === id ? { ...request, status: nextStatus } : request))
    );
  };

  return (
    <div className="page-shell">
      <header className="hero-card">
        <div className="eyebrow">Woodland Hills</div>
        <h1>Intake</h1>
        <p>
          Staff request portal for inventory, maintenance, safety issues, and operations suggestions.
        </p>
      </header>

      <nav className="tabs">
        <button className={activeTab === 'home' ? 'tab active' : 'tab'} onClick={() => setActiveTab('home')}>Home</button>
        <button className={activeTab === 'forms' ? 'tab active' : 'tab'} onClick={() => setActiveTab('forms')}>Forms</button>
        <button className={activeTab === 'manage' ? 'tab active' : 'tab'} onClick={() => setActiveTab('manage')}>Manage</button>
      </nav>

      {message ? <div className="message-banner">{message}</div> : null}

      {activeTab === 'home' && (
        <section className="card-grid">
          <HomeCard title="Maintenance Request" description="Report equipment, clubhouse, golf course, or facility issues that need attention." onClick={() => { setCurrentForm('Maintenance Request'); setActiveTab('forms'); }} />
          <HomeCard title="Inventory Request" description="Request items that are low or out of stock." onClick={() => { setCurrentForm('Inventory Request'); setActiveTab('forms'); }} />
          <HomeCard title="Ops / Safety / Suggestions" description="Submit process issues, safety concerns, and suggestions for improvement." onClick={() => { setCurrentForm('Ops / Safety / Suggestions'); setActiveTab('forms'); }} />
          <HomeCard title="Upload Photos or Videos" description="Placeholder area for media uploads tied to a request." onClick={() => { setCurrentForm('Upload Photos or Videos'); setActiveTab('forms'); }} />
          <HomeCard title="View Upcoming Events" description="Simple staff-facing event list placeholder." onClick={() => { setCurrentForm('View Upcoming Events'); setActiveTab('forms'); }} />
        </section>
      )}

      {activeTab === 'forms' && (
        <section className="section-stack">
          <div className="pill-row">
            {requestTypes.map((type) => (
              <button
                key={type}
                className={currentForm === type ? 'pill active' : 'pill'}
                onClick={() => setCurrentForm(type)}
              >
                {type}
              </button>
            ))}
          </div>

          {currentForm === 'Inventory Request' && (
            <section className="panel">
              <h2>Inventory Request</h2>
              <p className="panel-copy">Use this form to request items you are low on or out of.</p>
              <form className="form-grid" onSubmit={handleInventorySubmit}>
                <label>
                  <span>Your Name *</span>
                  <input value={inventoryForm.name} onChange={(e) => setInventoryForm({ ...inventoryForm, name: e.target.value })} />
                </label>

                <label>
                  <span>Where is it used? *</span>
                  <select value={inventoryForm.location} onChange={(e) => setInventoryForm({ ...inventoryForm, location: e.target.value })}>
                    <option value="">Choose</option>
                    {inventoryLocations.map((location) => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </label>

                <label className="full-width">
                  <span>Item needed *</span>
                  <input value={inventoryForm.item} onChange={(e) => setInventoryForm({ ...inventoryForm, item: e.target.value })} />
                </label>

                <label>
                  <span>How urgent is this?</span>
                  <select value={inventoryForm.urgency} onChange={(e) => setInventoryForm({ ...inventoryForm, urgency: e.target.value })}>
                    <option value="">Choose</option>
                    {urgencyOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>

                <label className="full-width">
                  <span>Additional Notes</span>
                  <textarea rows="5" value={inventoryForm.notes} onChange={(e) => setInventoryForm({ ...inventoryForm, notes: e.target.value })} />
                </label>

                <div className="full-width actions-row">
                  <button type="submit" className="primary-button">Submit</button>
                </div>
              </form>
            </section>
          )}

          {(currentForm === 'Maintenance Request' || currentForm === 'Ops / Safety / Suggestions') && (
            <section className="panel">
              <h2>{currentForm}</h2>
              <p className="panel-copy">
                This is ready to use now, and you can swap in your exact Google Form fields once we map the entry IDs.
              </p>
              <form className="form-grid" onSubmit={handleGenericSubmit}>
                <label className="full-width">
                  <span>Your Name *</span>
                  <input value={genericForm.name} onChange={(e) => setGenericForm({ ...genericForm, name: e.target.value })} />
                </label>

                <label className="full-width">
                  <span>Issue / Request *</span>
                  <input value={genericForm.item} onChange={(e) => setGenericForm({ ...genericForm, item: e.target.value })} />
                </label>

                <label>
                  <span>Urgency</span>
                  <select value={genericForm.urgency} onChange={(e) => setGenericForm({ ...genericForm, urgency: e.target.value })}>
                    {urgencyOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>

                <label className="full-width">
                  <span>Notes</span>
                  <textarea rows="5" value={genericForm.notes} onChange={(e) => setGenericForm({ ...genericForm, notes: e.target.value })} />
                </label>

                <div className="full-width actions-row">
                  <button type="submit" className="primary-button">Submit</button>
                </div>
              </form>
            </section>
          )}

          {currentForm === 'Upload Photos or Videos' && (
            <section className="panel">
              <h2>Upload Photos or Videos</h2>
              <div className="upload-placeholder">Drag and drop upload area placeholder</div>
              <p className="panel-copy">In the live version, this can be tied to a Google Form upload field or a cloud storage workflow.</p>
            </section>
          )}

          {currentForm === 'View Upcoming Events' && (
            <section className="panel">
              <h2>Upcoming Events</h2>
              <div className="list-card">Thursday League • 6:00 PM shotgun</div>
              <div className="list-card">Corporate Outing • Friday • 8:00 AM shotgun</div>
              <div className="list-card">Saturday Public Play • High demand morning tee times</div>
            </section>
          )}
        </section>
      )}

      {activeTab === 'manage' && (
        <section className="section-stack">
          <div className="stats-grid">
            <StatCard title="Total Requests" value={stats.total} copy="All submitted items" />
            <StatCard title="Open Requests" value={stats.open} copy="Not yet completed" />
            <StatCard title="High Priority" value={stats.urgent} copy="High and urgent items" />
            <StatCard title="Completed" value={stats.completed} copy="Closed out requests" />
          </div>

          <section className="panel filters-panel">
            <input placeholder="Search requests" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </section>

          <div className="request-list">
            {filteredRequests.map((request) => (
              <article className="request-card" key={request.id}>
                <div className="request-header">
                  <div>
                    <h3>#{request.id} • {request.item}</h3>
                    <p>{request.formType} • {request.location}</p>
                  </div>
                  <div className="badge-row">
                    <span className={`badge status-${request.status.toLowerCase()}`}>{request.status}</span>
                    <span className={`badge urgency-${request.urgency.toLowerCase()}`}>{request.urgency}</span>
                  </div>
                </div>
                <p><strong>Submitted by:</strong> {request.name}</p>
                <p><strong>Notes:</strong> {request.notes || 'None'}</p>
                <p className="timestamp">Submitted: {request.createdAt}</p>
                <div className="status-row">
                  <label>
                    <span>Status</span>
                    <select value={request.status} onChange={(e) => updateStatus(request.id, e.target.value)}>
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function HomeCard({ title, description, onClick }) {
  return (
    <button className="home-card" onClick={onClick}>
      <h3>{title}</h3>
      <p>{description}</p>
    </button>
  );
}

function StatCard({ title, value, copy }) {
  return (
    <article className="stat-card">
      <p>{title}</p>
      <h3>{value}</h3>
      <span>{copy}</span>
    </article>
  );
}
