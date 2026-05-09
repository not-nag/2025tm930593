import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsAPI } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#f59e0b', '#0891b2', '#2563eb', '#16a34a', '#6b7280', '#dc2626'];

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [myComplaints, setMyComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user.role === 'admin' || user.role === 'staff') {
          const res = await complaintsAPI.getStats();
          setStats(res.data.data);
        }
        // Fetch user's own complaints for residents
        if (user.role === 'resident') {
          const res = await complaintsAPI.getAll({ limit: 5 });
          setMyComplaints(res.data.data);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  // Resident Dashboard
  if (user.role === 'resident') {
    return (
      <div>
        <h1 style={{ marginBottom: '1.5rem' }}>Welcome, {user.name}</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">{'\u{1F4CB}'}</div>
            <div className="stat-info">
              <h3>{myComplaints.length}</h3>
              <p>My Complaints</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">{'\u{23F3}'}</div>
            <div className="stat-info">
              <h3>{myComplaints.filter((c) => c.status === 'pending').length}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">{'✅'}</div>
            <div className="stat-info">
              <h3>{myComplaints.filter((c) => c.status === 'resolved').length}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Recent Complaints</h2>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/complaints/new')}>
              + New Complaint
            </button>
          </div>

          {myComplaints.length === 0 ? (
            <div className="empty-state">
              <h3>No complaints yet</h3>
              <p>Submit your first maintenance request</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myComplaints.map((c) => (
                    <tr
                      key={c._id}
                      onClick={() => navigate(`/complaints/${c._id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{c.title}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {c.category.replace('_', ' ')}
                      </td>
                      <td>
                        <span className={`badge badge-${c.priority}`}>{c.priority}</span>
                      </td>
                      <td>
                        <span className={`badge badge-${c.status}`}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin/Staff Dashboard
  const statusData = stats?.statusBreakdown?.map((s) => ({
    name: s._id?.replace('_', ' ') || 'Unknown',
    value: s.count,
  })) || [];

  const categoryData = stats?.categoryBreakdown?.map((c) => ({
    name: c._id?.replace('_', ' ') || 'Unknown',
    count: c.count,
  })) || [];

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>
        {user.role === 'admin' ? 'Admin' : 'Staff'} Dashboard
      </h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">{'\u{1F4CB}'}</div>
          <div className="stat-info">
            <h3>{stats?.totalComplaints || 0}</h3>
            <p>Total Complaints</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">{'\u{23F3}'}</div>
          <div className="stat-info">
            <h3>{stats?.pendingCount || 0}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">{'\u{1F6E0}️'}</div>
          <div className="stat-info">
            <h3>{stats?.inProgressCount || 0}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">{'✅'}</div>
          <div className="stat-info">
            <h3>{stats?.resolvedCount || 0}</h3>
            <p>Resolved</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Complaints by Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Complaints by Category</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <h2>Recent Complaints</h2>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/complaints')}>
            View All
          </button>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Reported By</th>
                <th>Room</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentComplaints?.map((c) => (
                <tr
                  key={c._id}
                  onClick={() => navigate(`/complaints/${c._id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>{c.title}</td>
                  <td>{c.createdBy?.name}</td>
                  <td>{c.roomNumber}</td>
                  <td style={{ textTransform: 'capitalize' }}>
                    {c.category?.replace('_', ' ')}
                  </td>
                  <td>
                    <span className={`badge badge-${c.status}`}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
