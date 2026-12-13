import { useState, useEffect } from 'react';
import { 
  Search, Filter, MoreVertical, Shield, ShieldOff, 
  Trash2, Edit, ChevronLeft, ChevronRight, VolumeX, 
  Volume2, Database, X, MapPin, Monitor, MessageSquare, 
  Calendar, AlertTriangle, Cpu, User as UserIcon 
} from 'lucide-react';
import api from '../../../utils/api';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Profile Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [userChats, setUserChats] = useState([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [moderationLogs, setModerationLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users?page=${page}&search=${searchTerm}&status=${statusFilter}&role=${roleFilter}`);
      setUsers(res.data.users);
      setTotalPages(res.data.pages);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, statusFilter, roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleAction = async (userId, action, value = null) => {
    let reason = 'Admin panel administrative action';
    if (action === 'delete') {
      if (!window.confirm('PERMANENTLY DELETE this user? This action cannot be undone.')) return;
    }
    if (action === 'mute' && !value) {
      value = prompt('Mute duration in days:', '7');
      if (!value) return;
    }
    if (action === 'ban' || action === 'mute') {
      reason = prompt('Reason for this action:', 'Violation of terms');
      if (!reason) return;
    }

    try {
      if (action === 'delete') {
        await api.delete(`/admin/users/${userId}`);
        alert('User deleted successfully');
        if (selectedUser?._id === userId) setSelectedUser(null);
      } else {
        const res = await api.post(`/admin/users/${userId}/action`, { action, value, reason });
        if (selectedUser?._id === userId) {
          setSelectedUser(res.data.user);
        }
      }
      fetchUsers();
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.message || 'Server error'));
    }
  };

  const viewUserProfile = async (user) => {
    setSelectedUser(user);
    setUserChats([]);
    setModerationLogs([]);
    setLoadingChats(true);
    setLoadingLogs(true);
    
    try {
      const chatsRes = await api.get(`/admin/chats?userId=${user._id}`);
      setUserChats(chatsRes.data.chats || []);
    } catch (e) {
      console.error('Failed to fetch user chats:', e);
    } finally {
      setLoadingChats(false);
    }

    try {
      const logsRes = await api.get('/admin/moderation/logs');
      const filtered = (logsRes.data.logs || []).filter(l => {
        const logUserId = l.userId?._id || l.userId;
        return logUserId === user._id;
      });
      setModerationLogs(filtered);
    } catch (e) {
      console.error('Failed to fetch moderation logs:', e);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleDeleteUserChat = async (chatId) => {
    if (!window.confirm('Delete this chat session?')) return;
    try {
      await api.delete(`/admin/chats/${chatId}`);
      setUserChats(prev => prev.filter(c => c._id !== chatId));
      setSelectedUser(prev => prev ? { ...prev, chatsCount: Math.max(0, (prev.chatsCount || 0) - 1) } : null);
    } catch (err) {
      alert('Failed to delete chat: ' + (err.response?.data?.message || 'Server error'));
    }
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 24, border: '1px solid var(--border-subtle)', padding: 32, position: 'relative' }}>
      {/* Header & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 16 }}>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
            <input 
              placeholder="Search by name or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '10px 16px 10px 40px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-primary)', width: 300 }} 
            />
          </div>
          <button type="submit" style={{ padding: '10px 20px', background: 'var(--border-subtle)', border: 'none', borderRadius: 10, color: 'var(--text-primary)', cursor: 'pointer' }}>Search</button>
        </form>

        <div style={{ display: 'flex', gap: 12 }}>
          <select 
            value={roleFilter} 
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-secondary)', outline: 'none' }}
          >
            <option value="">All Roles</option>
            <option value="user">Users</option>
            <option value="moderator">Moderators</option>
            <option value="admin">Admins</option>
          </select>
          <select 
            value={statusFilter} 
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-secondary)', outline: 'none' }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
            <option value="suspended">Suspended</option>
            <option value="muted">Muted</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem' }}>USER IDENTITY</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem' }}>STATUS</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem' }}>ROLE</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem' }}>USAGE</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem' }}>GEO/DEVICE</th>
              <th style={{ padding: '16px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody style={{ opacity: loading ? 0.5 : 1 }}>
            {users.map((user) => (
              <tr 
                key={user._id} 
                style={{ borderBottom: '1px solid var(--bg-card)', transition: 'background 0.2s', cursor: 'pointer' }} 
                onClick={() => viewUserProfile(user)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'} 
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--bg-primary)', overflow: 'hidden' }}>
                      {user.avatar ? <img src={user.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (user.name ? user.name[0].toUpperCase() : '?')}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 10px', borderRadius: 8, fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase',
                    background: user.status === 'active' ? 'rgba(16,185,129,0.1)' : user.status === 'banned' ? 'rgba(248,113,113,0.1)' : 'rgba(245,158,11,0.1)',
                    color: user.status === 'active' ? '#10b981' : user.status === 'banned' ? '#f87171' : '#f59e0b'
                  }}>
                    {user.status || 'active'}
                  </span>
                </td>
                <td style={{ padding: '16px' }} onClick={e => e.stopPropagation()}>
                  <select 
                    value={user.role} 
                    onChange={(e) => handleAction(user._id, 'role', e.target.value)}
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8, color: 'var(--text-secondary)', padding: '6px 10px', fontSize: '0.8rem', outline: 'none' }}
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                    <option value="superadmin">Superadmin</option>
                  </select>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                    <Database size={14} color="var(--accent-primary)" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{((user.tokenUsage?.total || 0) / 1000).toFixed(1)}k</span>
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{user.chatsCount || 0} Chats</div>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.country || 'Unknown'}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{user.os || 'Unknown'} • {user.browser || '-'}</div>
                </td>
                <td style={{ padding: '16px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    {user.status === 'muted' ? (
                       <button onClick={() => handleAction(user._id, 'unban')} title="Unmute User" style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer' }}><Volume2 size={18} /></button>
                    ) : (
                       <button onClick={() => handleAction(user._id, 'mute')} title="Mute User" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><VolumeX size={18} /></button>
                    )}
                    
                    {user.status === 'active' ? (
                       <button onClick={() => handleAction(user._id, 'ban')} title="Ban User" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><ShieldOff size={18} /></button>
                    ) : (
                       <button onClick={() => handleAction(user._id, 'unban')} title="Unban User" style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer' }}><Shield size={18} /></button>
                    )}
                    
                    <button onClick={() => handleAction(user._id, 'delete')} title="Delete User" style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 40, borderTop: '1px solid var(--border-subtle)', paddingTop: 32 }}>
        <button 
          disabled={page === 1} 
          onClick={() => setPage(page - 1)}
          style={{ padding: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 12, color: 'var(--text-primary)', cursor: 'pointer', opacity: page === 1 ? 0.3 : 1 }}
        >
          <ChevronLeft size={20} />
        </button>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Page {page} of {totalPages}</span>
        <button 
          disabled={page === totalPages} 
          onClick={() => setPage(page + 1)}
          style={{ padding: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 12, color: 'var(--text-primary)', cursor: 'pointer', opacity: page === totalPages ? 0.3 : 1 }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Detailed User Profile Modal */}
      {selectedUser && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
          backdropFilter: 'blur(8px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              width: '100%', maxWidth: 840, maxHeight: '85vh',
              background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', borderRadius: 24,
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '24px 32px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-card)'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserIcon size={18} color="var(--accent-primary)" /> User Administrative Profile
              </h3>
              <button 
                onClick={() => setSelectedUser(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
              
              {/* Profile Summary & Admin controls grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 32, marginBottom: 32 }}>
                
                {/* Left Card: Summary & Quick Actions */}
                <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                  <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--bg-primary)', fontSize: '2rem', overflow: 'hidden', margin: '0 auto 16px' }}>
                    {selectedUser.avatar ? <img src={selectedUser.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : selectedUser.name?.[0]?.toUpperCase()}
                  </div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{selectedUser.name}</h4>
                  <p style={{ margin: '0 0 16px 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedUser.email}</p>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: 8, fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase',
                      background: selectedUser.status === 'active' ? 'rgba(16,185,129,0.1)' : selectedUser.status === 'banned' ? 'rgba(248,113,113,0.1)' : 'rgba(245,158,11,0.1)',
                      color: selectedUser.status === 'active' ? '#10b981' : selectedUser.status === 'banned' ? '#f87171' : '#f59e0b'
                    }}>
                      {selectedUser.status}
                    </span>
                    <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)' }}>
                      {selectedUser.role}
                    </span>
                  </div>

                  <div style={{ width: '100%', height: 1, background: 'var(--border-subtle)', marginBottom: 20 }} />

                  {/* Actions list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Change User Role</label>
                      <select 
                        value={selectedUser.role} 
                        onChange={(e) => handleAction(selectedUser._id, 'role', e.target.value)}
                        style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-secondary)', padding: '10px', fontSize: '0.85rem', outline: 'none' }}
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      {selectedUser.status === 'muted' ? (
                        <button 
                          onClick={() => handleAction(selectedUser._id, 'unban')}
                          style={{ flex: 1, padding: '10px', background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: 10, color: '#10b981', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                          <Volume2 size={14} /> Unmute
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleAction(selectedUser._id, 'mute')}
                          style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                          <VolumeX size={14} /> Mute
                        </button>
                      )}

                      {selectedUser.status === 'banned' ? (
                        <button 
                          onClick={() => handleAction(selectedUser._id, 'unban')}
                          style={{ flex: 1, padding: '10px', background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: 10, color: '#10b981', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                          <Shield size={14} /> Unban
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleAction(selectedUser._id, 'ban')}
                          style={{ flex: 1, padding: '10px', background: 'rgba(248,113,113,0.1)', border: 'none', borderRadius: 10, color: '#f87171', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        >
                          <ShieldOff size={14} /> Ban User
                        </button>
                      )}
                    </div>

                    <button 
                      onClick={() => handleAction(selectedUser._id, 'delete')}
                      style={{ padding: '12px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, color: '#f87171', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', width: '100%', marginTop: 8 }}
                    >
                      Delete Account
                    </button>
                  </div>
                </div>

                {/* Right Panel: Metadata details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  
                  {/* Usage Metrics block */}
                  <div style={{ background: '#1c1c1c', border: '1px solid var(--border-glass)', borderRadius: 16, padding: 20 }}>
                    <h5 style={{ margin: '0 0 14px 0', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Cpu size={15} color="var(--accent-primary)" /> Usage & Token Analytics
                    </h5>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Tokens</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                          {(selectedUser.tokenUsage?.total || 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Today's Tokens</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                          {(selectedUser.tokenUsage?.today || 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Chat Rooms</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                          {selectedUser.chatsCount || 0} Sessions
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Last Token Update</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: 8 }}>
                          {selectedUser.tokenUsage?.lastUpdated ? new Date(selectedUser.tokenUsage.lastUpdated).toLocaleString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Device and Geo metadata */}
                  <div style={{ background: '#1c1c1c', border: '1px solid var(--border-glass)', borderRadius: 16, padding: 20 }}>
                    <h5 style={{ margin: '0 0 14px 0', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Monitor size={15} color="var(--accent-primary)" /> Client environment
                    </h5>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <MapPin size={16} color="var(--text-muted)" style={{ marginTop: 2 }} />
                        <div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Geographical Node</div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                            {selectedUser.country || 'Unknown'} {selectedUser.city ? `(${selectedUser.city})` : ''}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>Timezone: {selectedUser.timezone || '-'}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <Monitor size={16} color="var(--text-muted)" style={{ marginTop: 2 }} />
                        <div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>System Specification</div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                            {selectedUser.os || 'Unknown OS'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Browser: {selectedUser.browser || '-'}</div>
                          {selectedUser.screenSize && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Screen: {selectedUser.screenSize}</div>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Creation dates */}
                  <div style={{ background: '#1c1c1c', border: '1px solid var(--border-glass)', borderRadius: 16, padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Calendar size={16} color="var(--text-muted)" />
                      <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Registration Date</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {new Date(selectedUser.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Last Active</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {selectedUser.lastActive ? new Date(selectedUser.lastActive).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Chat history sessions & logs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, borderTop: '1px solid var(--border-subtle)', paddingTop: 32 }}>
                
                {/* Chats list */}
                <div>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MessageSquare size={16} color="var(--accent-primary)" /> Chat Session Logs ({(userChats || []).length})
                  </h4>

                  {loadingChats ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '30px 0' }}>
                      <div style={{ width: 24, height: 24, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    </div>
                  ) : userChats.length === 0 ? (
                    <div style={{ padding: '24px', background: '#0e0e0e', border: '1px solid var(--border-subtle)', borderRadius: 12, textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
                      No active sessions found.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto', paddingRight: 6 }}>
                      {userChats.map(chat => (
                        <div 
                          key={chat._id} 
                          style={{
                            background: '#0d0d0d', border: '1px solid var(--border-subtle)', borderRadius: 12,
                            padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1, marginRight: 12 }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {chat.title}
                            </div>
                            <div style={{ display: 'flex', gap: 8, fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>
                              <span>{chat.subject}</span>
                              <span>•</span>
                              <span>{chat.messages?.length || chat.messageCount || 0} messages</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleDeleteUserChat(chat._id)}
                            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 4 }}
                            title="Delete Chat Log"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Moderation Flags logs */}
                <div>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} color="var(--accent-primary)" /> Moderation Flags ({(moderationLogs || []).length})
                  </h4>

                  {loadingLogs ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '30px 0' }}>
                      <div style={{ width: 24, height: 24, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    </div>
                  ) : moderationLogs.length === 0 ? (
                    <div style={{ padding: '24px', background: '#0e0e0e', border: '1px solid var(--border-subtle)', borderRadius: 12, textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
                      Clean record. No moderation flags found.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto', paddingRight: 6 }}>
                      {moderationLogs.map((log, idx) => (
                        <div 
                          key={log._id || idx} 
                          style={{
                            background: 'rgba(239, 68, 68, 0.03)', border: '1px solid rgba(239, 68, 68, 0.1)',
                            borderRadius: 12, padding: '12px 16px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#f87171', fontWeight: 700 }}>
                            <span style={{ textTransform: 'uppercase' }}>Risk: {log.riskLevel}</span>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{new Date(log.timestamp).toLocaleDateString()}</span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6, fontStyle: 'italic', wordBreak: 'break-all' }}>
                            "{log.content?.substring(0, 100)}{log.content?.length > 100 ? '...' : ''}"
                          </div>
                          {log.categories?.length > 0 && (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
                              {log.categories.map(c => (
                                <span key={c} style={{ fontSize: '0.6rem', background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', padding: '2px 6px', borderRadius: 4 }}>
                                  {c}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
