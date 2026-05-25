import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { groupAPI } from '../utils/api';

const GroupsPage = () => {
  const [groups, setGroups] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const data = await groupAPI.getMyGroups();
      setGroups(data.groups);
    } catch (err) {
      console.error('加载小组失败:', err.message);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await groupAPI.create(newGroupName, newGroupDesc);
      setShowCreateModal(false);
      setNewGroupName('');
      setNewGroupDesc('');
      loadGroups();
    } catch (err) {
      setError(err.message || '创建小组失败');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await groupAPI.join(inviteCode);
      setShowJoinModal(false);
      setInviteCode('');
      loadGroups();
    } catch (err) {
      setError(err.message || '加入小组失败');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  return (
    <div>
      <div className="navbar">
        <h2>心理支持小组</h2>
        <div className="navbar-right">
          <span>欢迎，{user?.username}</span>
          <button className="btn btn-secondary" onClick={logout}>退出登录</button>
        </div>
      </div>

      <div className="container">
        <div className="header">
          <h1>我的小组</h1>
          <p>在这里与他人分享心情，互相支持</p>
        </div>

        <div className="card">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              + 创建新小组
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setShowJoinModal(true)}
            >
              加入小组
            </button>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-state-icon">💬</div>
            <p>你还没有加入任何小组</p>
            <p style={{ fontSize: '14px', marginTop: '8px' }}>
              创建一个新小组或使用邀请码加入已有小组
            </p>
          </div>
        ) : (
          <div className="groups-grid">
            {groups.map((group) => (
              <div
                key={group.id}
                className="group-card"
                onClick={() => navigate(`/groups/${group.id}`)}
              >
                <h3>{group.name}</h3>
                {group.description && <p>{group.description}</p>}
                <div className="group-meta">
                  <span>👥 {group.memberCount} 成员</span>
                  <span>创建于 {formatDate(group.createdAt)}</span>
                </div>
                <div style={{ marginTop: '12px' }}>
                  <span className="invite-code">邀请码: {group.inviteCode}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>创建新小组</h3>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreateGroup}>
              <div className="form-group">
                <label>小组名称</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                  placeholder="请输入小组名称"
                  maxLength={50}
                />
              </div>
              <div className="form-group">
                <label>小组描述（可选）</label>
                <textarea
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="请输入小组描述"
                  rows={3}
                  maxLength={200}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading}
              >
                {loading ? '创建中...' : '创建小组'}
              </button>
            </form>
          </div>
        </div>
      )}

      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>加入小组</h3>
              <button className="close-btn" onClick={() => setShowJoinModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleJoinGroup}>
              <div className="form-group">
                <label>邀请码</label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  required
                  placeholder="请输入邀请码"
                  maxLength={8}
                  style={{ textTransform: 'uppercase', letterSpacing: '2px' }}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading}
              >
                {loading ? '加入中...' : '加入小组'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupsPage;
