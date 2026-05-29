import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      if (activeTab === 'dashboard' || activeTab === 'analytics') {
        const res = await fetch(`${API_URL}/api/analytics/summary`);
        setAnalytics(await res.json());
      }
      if (activeTab === 'companies') {
        const res = await fetch(`${API_URL}/api/companies`);
        setCompanies(await res.json());
      }
      if (activeTab === 'contacts') {
        const res = await fetch(`${API_URL}/api/contacts`);
        setContacts(await res.json());
      }
      if (activeTab === 'deals') {
        const res = await fetch(`${API_URL}/api/deals`);
        setDeals(await res.json());
      }
      if (activeTab === 'tasks') {
        const res = await fetch(`${API_URL}/api/tasks`);
        setTasks(await res.json());
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingId(item?.id || null);
    setFormData(item || {});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({});
    setEditingId(null);
    setModalType(null);
  };

  const saveItem = async () => {
    const url = editingId
      ? `${API_URL}/api/${modalType}/${editingId}`
      : `${API_URL}/api/${modalType}`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        closeModal();
        loadData();
      }
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const deleteItem = async (type, id) => {
    if (confirm('Delete this item?')) {
      try {
        await fetch(`${API_URL}/api/${type}/${id}`, { method: 'DELETE' });
        loadData();
      } catch (err) {
        console.error('Error deleting:', err);
      }
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h1>CRM System</h1>
        <div className="nav-links">
          <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
          <button className={activeTab === 'companies' ? 'active' : ''} onClick={() => setActiveTab('companies')}>Companies</button>
          <button className={activeTab === 'contacts' ? 'active' : ''} onClick={() => setActiveTab('contacts')}>Contacts</button>
          <button className={activeTab === 'deals' ? 'active' : ''} onClick={() => setActiveTab('deals')}>Deals</button>
          <button className={activeTab === 'tasks' ? 'active' : ''} onClick={() => setActiveTab('tasks')}>Tasks</button>
        </div>
      </nav>

      <div className="container">
        {activeTab === 'dashboard' && <Dashboard analytics={analytics} />}

        {activeTab === 'companies' && (
          <div>
            <div className="header">
              <h2>Companies</h2>
              <button className="btn-primary" onClick={() => openModal('companies')}>+ Add Company</button>
            </div>
            <CompanyList companies={companies} onEdit={(c) => openModal('companies', c)} onDelete={(id) => deleteItem('companies', id)} />
          </div>
        )}

        {activeTab === 'contacts' && (
          <div>
            <div className="header">
              <h2>Contacts</h2>
              <button className="btn-primary" onClick={() => openModal('contacts')}>+ Add Contact</button>
            </div>
            <ContactList contacts={contacts} onEdit={(c) => openModal('contacts', c)} onDelete={(id) => deleteItem('contacts', id)} />
          </div>
        )}

        {activeTab === 'deals' && (
          <div>
            <div className="header">
              <h2>Deal Pipeline</h2>
              <button className="btn-primary" onClick={() => openModal('deals')}>+ Add Deal</button>
            </div>
            <DealPipeline deals={deals} onEdit={(d) => openModal('deals', d)} onDelete={(id) => deleteItem('deals', id)} />
          </div>
        )}

        {activeTab === 'tasks' && (
          <div>
            <div className="header">
              <h2>Tasks</h2>
              <button className="btn-primary" onClick={() => openModal('tasks')}>+ Add Task</button>
            </div>
            <TaskList tasks={tasks} onEdit={(t) => openModal('tasks', t)} onDelete={(id) => deleteItem('tasks', id)} />
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          type={modalType}
          formData={formData}
          setFormData={setFormData}
          onSave={saveItem}
          onClose={closeModal}
          companies={companies}
          contacts={contacts}
        />
      )}
    </div>
  );
}

function Dashboard({ analytics }) {
  if (!analytics) return <div>Loading...</div>;

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{analytics.total_companies}</h3>
          <p>Companies</p>
        </div>
        <div className="stat-card">
          <h3>{analytics.total_contacts}</h3>
          <p>Contacts</p>
        </div>
        <div className="stat-card">
          <h3>${(analytics.pipeline_value || 0).toLocaleString()}</h3>
          <p>Pipeline Value</p>
        </div>
        <div className="stat-card">
          <h3>{analytics.total_deals}</h3>
          <p>Total Deals</p>
        </div>
        <div className="stat-card">
          <h3>{analytics.open_tasks}</h3>
          <p>Open Tasks</p>
        </div>
      </div>
    </div>
  );
}

function CompanyList({ companies, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Industry</th>
          <th>Phone</th>
          <th>Website</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {companies.map(c => (
          <tr key={c.id}>
            <td>{c.name}</td>
            <td>{c.industry}</td>
            <td>{c.phone}</td>
            <td>{c.website}</td>
            <td>
              <button className="btn-small" onClick={() => onEdit(c)}>Edit</button>
              <button className="btn-small btn-delete" onClick={() => onDelete(c.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ContactList({ contacts, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Company</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Title</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {contacts.map(c => (
          <tr key={c.id}>
            <td>{c.first_name} {c.last_name}</td>
            <td>{c.company_name}</td>
            <td>{c.email}</td>
            <td>{c.phone}</td>
            <td>{c.title}</td>
            <td>
              <button className="btn-small" onClick={() => onEdit(c)}>Edit</button>
              <button className="btn-small btn-delete" onClick={() => onDelete(c.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DealPipeline({ deals, onEdit, onDelete }) {
  const stages = ['prospect', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

  return (
    <div className="pipeline">
      {stages.map(stage => (
        <div key={stage} className="pipeline-column">
          <h3>{stage.charAt(0).toUpperCase() + stage.slice(1)}</h3>
          <div className="deals-list">
            {deals.filter(d => d.stage === stage).map(deal => (
              <div key={deal.id} className="deal-card">
                <h4>{deal.title}</h4>
                <p className="company">{deal.company_name}</p>
                <p className="amount">${deal.amount?.toLocaleString()}</p>
                <div className="deal-actions">
                  <button className="btn-small" onClick={() => onEdit(deal)}>Edit</button>
                  <button className="btn-small btn-delete" onClick={() => onDelete(deal.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TaskList({ tasks, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Due Date</th>
          <th>Assigned To</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map(t => (
          <tr key={t.id}>
            <td>{t.title}</td>
            <td><span className={`badge ${t.status}`}>{t.status}</span></td>
            <td><span className={`badge ${t.priority}`}>{t.priority}</span></td>
            <td>{t.due_date}</td>
            <td>{t.assigned_to}</td>
            <td>
              <button className="btn-small" onClick={() => onEdit(t)}>Edit</button>
              <button className="btn-small btn-delete" onClick={() => onDelete(t.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Modal({ type, formData, setFormData, onSave, onClose, companies, contacts }) {
  const fields = {
    companies: [
      { name: 'name', label: 'Company Name', type: 'text', required: true },
      { name: 'industry', label: 'Industry', type: 'text' },
      { name: 'website', label: 'Website', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'address', label: 'Address', type: 'text' },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'state', label: 'State', type: 'text' },
      { name: 'zip_code', label: 'Zip Code', type: 'text' }
    ],
    contacts: [
      { name: 'company_id', label: 'Company', type: 'select', options: companies, optionLabel: 'name', optionValue: 'id' },
      { name: 'first_name', label: 'First Name', type: 'text', required: true },
      { name: 'last_name', label: 'Last Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'department', label: 'Department', type: 'text' }
    ],
    deals: [
      { name: 'company_id', label: 'Company', type: 'select', options: companies, optionLabel: 'name', optionValue: 'id', required: true },
      { name: 'contact_id', label: 'Contact', type: 'select', options: contacts, optionLabel: (c) => `${c.first_name} ${c.last_name}`, optionValue: 'id' },
      { name: 'title', label: 'Deal Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'amount', label: 'Amount', type: 'number' },
      { name: 'stage', label: 'Stage', type: 'select', options: [
        { value: 'prospect', label: 'Prospect' },
        { value: 'qualified', label: 'Qualified' },
        { value: 'proposal', label: 'Proposal' },
        { value: 'negotiation', label: 'Negotiation' },
        { value: 'won', label: 'Won' },
        { value: 'lost', label: 'Lost' }
      ], optionLabel: 'label', optionValue: 'value' },
      { name: 'probability', label: 'Probability (%)', type: 'number' },
      { name: 'expected_close_date', label: 'Expected Close Date', type: 'date' }
    ],
    tasks: [
      { name: 'title', label: 'Task Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'due_date', label: 'Due Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'open', label: 'Open' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' }
      ], optionLabel: 'label', optionValue: 'value' },
      { name: 'priority', label: 'Priority', type: 'select', options: [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' }
      ], optionLabel: 'label', optionValue: 'value' },
      { name: 'assigned_to', label: 'Assigned To', type: 'text' }
    ]
  };

  const typeFields = fields[type] || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{formData.id ? 'Edit' : 'Add'} {type}</h2>
        <form>
          {typeFields.map(field => (
            <div key={field.name} className="form-group">
              <label>{field.label}</label>
              {field.type === 'select' ? (
                <select
                  value={formData[field.name] || ''}
                  onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                  required={field.required}
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map(opt => (
                    <option key={opt[field.optionValue]} value={opt[field.optionValue]}>
                      {typeof field.optionLabel === 'function' ? field.optionLabel(opt) : opt[field.optionLabel]}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  value={formData[field.name] || ''}
                  onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                />
              ) : (
                <input
                  type={field.type}
                  value={formData[field.name] || ''}
                  onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                  required={field.required}
                />
              )}
            </div>
          ))}
          <div className="modal-buttons">
            <button type="button" className="btn-primary" onClick={saveItem}>Save</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
