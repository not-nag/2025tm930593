import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsAPI, usersAPI } from '../services/api';
import toast from 'react-hot-toast';

const ComplaintDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await complaintsAPI.getById(id);
        setComplaint(res.data.data);

        if (user.role === 'admin') {
          const staffRes = await usersAPI.getStaff();
          setStaffList(staffRes.data.data);
        }
      } catch (error) {
        toast.error('Complaint not found');
        navigate('/complaints');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user.role, navigate]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await complaintsAPI.update(id, { status: newStatus });
      setComplaint(res.data.data);
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleAssign = async () => {
    if (!selectedStaff) return toast.error('Please select a staff member');
    try {
      const res = await complaintsAPI.assign(id, selectedStaff);
      setComplaint(res.data.data);
      toast.success('Complaint assigned successfully');
    } catch (error) {
      toast.error('Failed to assign complaint');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const res = await complaintsAPI.addComment(id, comment);
      setComplaint((prev) => ({ ...prev, comments: res.data.data }));
      setComment('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await complaintsAPI.delete(id);
      toast.success('Complaint deleted');
      navigate('/complaints');
    } catch (error) {
      toast.error('Failed to delete complaint');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!complaint) return null;

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate('/complaints')} style={{ marginBottom: '1rem' }}>
        &larr; Back to Complaints
      </button>

      <div className="detail-header">
        <div>
          <h1>{complaint.title}</h1>
          <div className="detail-meta">
            <span>
              <strong>Status:</strong>{' '}
              <span className={`badge badge-${complaint.status}`}>
                {complaint.status.replace('_', ' ')}
              </span>
            </span>
            <span>
              <strong>Priority:</strong>{' '}
              <span className={`badge badge-${complaint.priority}`}>{complaint.priority}</span>
            </span>
            <span>
              <strong>Category:</strong> {complaint.category.replace('_', ' ')}
            </span>
            <span>
              <strong>Created:</strong> {new Date(complaint.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        {user.role === 'admin' && (
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            Delete
          </button>
        )}
      </div>

      <div className="detail-grid">
        {/* Left Column - Main Info */}
        <div>
          <div className="card">
            <h2 style={{ marginBottom: '0.75rem' }}>Description</h2>
            <p style={{ color: 'var(--gray-600)', lineHeight: 1.7 }}>{complaint.description}</p>
          </div>

          {/* Comments */}
          <div className="card">
            <h2 style={{ marginBottom: '0.75rem' }}>
              Comments ({complaint.comments?.length || 0})
            </h2>

            {complaint.comments?.length === 0 && (
              <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem' }}>No comments yet</p>
            )}

            {complaint.comments?.map((c, i) => (
              <div key={i} className="comment">
                <div className="comment-header">
                  <strong>
                    {c.user?.name} ({c.user?.role})
                  </strong>
                  <span>{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p style={{ fontSize: '0.9rem' }}>{c.text}</p>
              </div>
            ))}

            <form onSubmit={handleAddComment} style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <textarea
                  className="form-control"
                  rows="2"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Add Comment
              </button>
            </form>
          </div>
        </div>

        {/* Right Column - Details & Actions */}
        <div>
          <div className="card">
            <h2 style={{ marginBottom: '0.75rem' }}>Details</h2>
            <div style={{ fontSize: '0.9rem' }}>
              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Reported By:</strong> {complaint.createdBy?.name}
              </p>
              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Email:</strong> {complaint.createdBy?.email}
              </p>
              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Room:</strong> {complaint.roomNumber}
              </p>
              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Block:</strong> {complaint.hostelBlock}
              </p>
              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Assigned To:</strong>{' '}
                {complaint.assignedTo?.name || 'Unassigned'}
              </p>
              {complaint.resolvedAt && (
                <p style={{ marginBottom: '0.5rem' }}>
                  <strong>Resolved:</strong>{' '}
                  {new Date(complaint.resolvedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Admin Actions */}
          {user.role === 'admin' && (
            <div className="card">
              <h2 style={{ marginBottom: '0.75rem' }}>Admin Actions</h2>

              {/* Assign Staff */}
              <div className="form-group">
                <label>Assign to Staff</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    className="form-control"
                    value={selectedStaff}
                    onChange={(e) => setSelectedStaff(e.target.value)}
                  >
                    <option value="">Select Staff</option>
                    {staffList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.specialization || 'General'})
                      </option>
                    ))}
                  </select>
                  <button className="btn btn-primary btn-sm" onClick={handleAssign}>
                    Assign
                  </button>
                </div>
              </div>

              {/* Status Change */}
              <div className="form-group">
                <label>Change Status</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {['pending', 'in_progress', 'resolved', 'rejected'].map((s) => (
                    <button
                      key={s}
                      className={`btn btn-sm ${complaint.status === s ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => handleStatusChange(s)}
                      disabled={complaint.status === s}
                    >
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Staff Actions */}
          {user.role === 'staff' && complaint.assignedTo?._id === user._id && (
            <div className="card">
              <h2 style={{ marginBottom: '0.75rem' }}>Update Status</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['in_progress', 'resolved'].map((s) => (
                  <button
                    key={s}
                    className={`btn btn-sm ${complaint.status === s ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleStatusChange(s)}
                    disabled={complaint.status === s}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetailPage;
