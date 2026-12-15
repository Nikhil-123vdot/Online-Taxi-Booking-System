import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { adminAPI } from '../../services/api';
import './Admin.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    adminAPI.getUsers()
      .then(res => setUsers(res.data.users))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const handleBlock = async (id) => {
    try {
      await adminAPI.blockUser(id);
      setUsers(users.map(u => u._id === id ? { ...u, status: 'blocked' } : u));
      toast.success('User blocked');
    } catch (err) {
      toast.error('Failed to block user');
    }
  };

  const handleUnblock = async (id) => {
    try {
      await adminAPI.unblockUser(id);
      setUsers(users.map(u => u._id === id ? { ...u, status: 'active' } : u));
      toast.success('User unblocked');
    } catch (err) {
      toast.error('Failed to unblock user');
    }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader fullScreen />;

  return (
    <div className="admin-page">
      <div className="admin-header"><h1>Manage Users 👥</h1><p>View and manage all registered users</p></div>
      <Card>
        <div className="search-bar">
          <input type="text" placeholder="Search users..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="search-input" />
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td><span className={`status-badge status-${user.status}`}>{user.status}</span></td>
                  <td>
                    {user.status === 'active'
                      ? <Button size="small" variant="danger" onClick={() => handleBlock(user._id)}>Block</Button>
                      : <Button size="small" variant="success" onClick={() => handleUnblock(user._id)}>Unblock</Button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="empty-state"><p>No users found</p></div>}
      </Card>
    </div>
  );
};

export default ManageUsers;
