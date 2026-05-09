import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '\u{1F4CA}', roles: ['resident', 'staff', 'admin'] },
    { path: '/complaints', label: 'Complaints', icon: '\u{1F4CB}', roles: ['resident', 'staff', 'admin'] },
    { path: '/complaints/new', label: 'New Complaint', icon: '➕', roles: ['resident'] },
    { path: '/users', label: 'Manage Users', icon: '\u{1F465}', roles: ['admin'] },
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>Maintenance Tracker</h2>
          <span>Hostel Management System</span>
        </div>

        <nav className="sidebar-nav">
          {navItems
            .filter((item) => item.roles.includes(user?.role))
            .map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-name">{user?.name}</div>
          <div className="user-role">{user?.role}</div>
          {user?.roomNumber && (
            <div className="user-role">Room: {user.roomNumber}</div>
          )}
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;
