import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsAPI } from '../services/api';

const ComplaintsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    search: '',
    page: 1,
  });

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      params.page = filters.page;
      params.limit = 10;

      const res = await complaintsAPI.getAll(params);
      setComplaints(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  return (
    <div>
      <div className="card-header" style={{ marginBottom: '1rem' }}>
        <h1>Complaints</h1>
        {user.role === 'resident' && (
          <button className="btn btn-primary" onClick={() => navigate('/complaints/new')}>
            + New Complaint
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search complaints..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
        <select
          className="form-control"
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          className="form-control"
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="plumbing">Plumbing</option>
          <option value="electrical">Electrical</option>
          <option value="furniture">Furniture</option>
          <option value="cleaning">Cleaning</option>
          <option value="pest_control">Pest Control</option>
          <option value="internet">Internet</option>
          <option value="security">Security</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading">
            <div className="spinner" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h3>No complaints found</h3>
            <p>Try adjusting your filters or create a new complaint</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    {user.role !== 'resident' && <th>Reported By</th>}
                    <th>Room</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr
                      key={c._id}
                      onClick={() => navigate(`/complaints/${c._id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ fontWeight: 500 }}>{c.title}</td>
                      {user.role !== 'resident' && <td>{c.createdBy?.name}</td>}
                      <td>{c.roomNumber}</td>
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

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  disabled={pagination.page === 1}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                >
                  Previous
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => (
                  <button
                    key={i + 1}
                    className={pagination.page === i + 1 ? 'active' : ''}
                    onClick={() => setFilters((p) => ({ ...p, page: i + 1 }))}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={pagination.page === pagination.pages}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
          Showing {complaints.length} of {pagination.total} complaints
        </p>
      </div>
    </div>
  );
};

export default ComplaintsPage;
