import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { groupAPI, postAPI } from '../utils/api';

const COLORS = {
  '焦虑': '#FFC107',
  '平静': '#17A2B8',
  '开心': '#28A745',
  '悲伤': '#DC3545',
  '愤怒': '#C82333',
  '恐惧': '#6C757D',
  '希望': '#FFB74D',
  '孤独': '#9E9E9E'
};

const GroupDetailPage = () => {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [emotions, setEmotions] = useState([]);
  const [statistics, setStatistics] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    loadGroupData();
    loadEmotions();
  }, [groupId]);

  const loadGroupData = async () => {
    try {
      const [groupData, postsData, statsData] = await Promise.all([
        groupAPI.getGroup(groupId),
        postAPI.getPosts(groupId),
        postAPI.getStatistics(groupId)
      ]);
      setGroup(groupData.group);
      setPosts(postsData.posts);
      setStatistics(statsData.statistics);
    } catch (err) {
      console.error('加载数据失败:', err.message);
    }
  };

  const loadEmotions = async () => {
    try {
      const data = await postAPI.getEmotions();
      setEmotions(data.emotions);
    } catch (err) {
      console.error('加载情绪标签失败:', err.message);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!selectedEmotion) {
      setError('请选择情绪标签');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await postAPI.create(groupId, newPostContent, selectedEmotion);
      setNewPostContent('');
      setSelectedEmotion('');
      loadGroupData();
    } catch (err) {
      setError(err.message || '发布失败');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const copyInviteCode = () => {
    if (group) {
      navigator.clipboard.writeText(group.inviteCode);
      alert('邀请码已复制到剪贴板');
    }
  };

  const chartData = statistics.map(item => ({
    name: item.emotion,
    value: item.count
  }));

  return (
    <div>
      <div className="navbar">
        <Link to="/groups" style={{ textDecoration: 'none', color: '#667eea' }}>
          <h2>← 返回小组列表</h2>
        </Link>
        <div className="navbar-right">
          <button className="btn btn-secondary" onClick={logout}>退出登录</button>
        </div>
      </div>

      <div className="container">
        {group && (
          <div className="group-header-info">
            <div>
              <h2>{group.name}</h2>
              {group.description && <p style={{ color: 'rgba(255,255,255,0.8)' }}>{group.description}</p>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="invite-code" onClick={copyInviteCode} style={{ cursor: 'pointer' }}>
                📋 邀请码: {group.inviteCode}
              </span>
              <span style={{ color: 'white' }}>👥 {group.memberCount} 成员</span>
            </div>
          </div>
        )}

        <div className="create-post-section">
          <h3>发布匿名日记</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleCreatePost}>
            <div className="form-group">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="写下你的心情和想法..."
                rows={4}
                maxLength={1000}
                required
              />
            </div>
            <div className="form-group">
              <label>选择你的情绪：</label>
              <div className="emotion-selector">
                {emotions.map((emotion) => (
                  <button
                    key={emotion}
                    type="button"
                    className={`emotion-tag ${selectedEmotion === emotion ? 'selected' : ''}`}
                    onClick={() => setSelectedEmotion(emotion)}
                  >
                    {emotion}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !selectedEmotion}
            >
              {loading ? '发布中...' : '发布日记'}
            </button>
          </form>
        </div>

        <div className="posts-container">
          <div>
            <h3 style={{ color: 'white', marginBottom: '16px' }}>小组日记流</h3>
            {posts.length === 0 ? (
              <div className="card empty-state">
                <div className="empty-state-icon">📝</div>
                <p>还没有日记</p>
                <p style={{ fontSize: '14px', marginTop: '8px' }}>
                  成为第一个分享心情的人吧
                </p>
              </div>
            ) : (
              <div className="posts-list">
                {posts.map((post) => (
                  <div key={post.id} className="post-card">
                    <span className={`post-emotion emotion-${post.emotion}`}>
                      {post.emotion}
                    </span>
                    <p className="post-content">{post.content}</p>
                    <span className="post-date">{formatDate(post.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="chart-container">
              <h3>情绪分布</h3>
              {chartData.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📊</div>
                  <p>暂无数据</p>
                  <p style={{ fontSize: '14px', marginTop: '8px' }}>
                    发布日记后将显示情绪分布
                  </p>
                </div>
              ) : (
                <div style={{ width: '100%', height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetailPage;
