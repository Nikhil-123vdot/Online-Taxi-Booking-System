import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { adminAPI } from '../../services/api';
import './Admin.css';

const Reports = () => {
  const [range, setRange] = useState('week');
  const [data, setData] = useState({ revenueData: [], topDrivers: [], metrics: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminAPI.getReports(range)
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, [range]);

  const maxRevenue = data.revenueData.length > 0
    ? Math.max(...data.revenueData.map(d => d.revenue))
    : 1;

  if (loading) return <Loader fullScreen />;

  return (
    <div className="admin-page">
      <div className="admin-header"><h1>Reports & Analytics 📈</h1><p>View system performance and statistics</p></div>

      <div style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}>
        {['week', 'month', 'year'].map(r => (
          <Button key={r} variant={range === r ? 'primary' : 'outline'} onClick={() => setRange(r)}>
            {r === 'week' ? 'This Week' : r === 'month' ? 'This Month' : 'This Year'}
          </Button>
        ))}
      </div>

      <Card title="Revenue Overview">
        {data.revenueData.length === 0 ? (
          <div className="empty-state"><p>No revenue data for this period</p></div>
        ) : (
          <div className="chart-container">
            {data.revenueData.map((d, i) => (
              <div key={i} className="chart-bar-wrapper">
                <div className="chart-bar-label">${(d.revenue / 1000).toFixed(1)}k</div>
                <div className="chart-bar" style={{ height: `${(d.revenue / maxRevenue) * 200}px`, backgroundColor: 'var(--primary-color)' }}></div>
                <div className="chart-bar-date">{d._id}</div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginTop: '24px' }}>
        <Card title="Top Performing Drivers">
          {data.topDrivers.length === 0 ? (
            <div className="empty-state"><p>No data available</p></div>
          ) : (
            <div className="ranking-list">
              {data.topDrivers.map((d, i) => (
                <div key={i} className="ranking-item">
                  <span className="rank">{['🥇','🥈','🥉'][i] || i + 1}</span>
                  <span className="name">{d.name}</span>
                  <span className="value">{d.trips} trips · ${d.earnings}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="System Metrics">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="metric-box">
              <div className="metric-value">{data.metrics.completionRate || 0}%</div>
              <div className="metric-label">Completion Rate</div>
            </div>
            <div className="metric-box">
              <div className="metric-value">{data.metrics.avgRating || 0}</div>
              <div className="metric-label">Avg Rating</div>
            </div>
            <div className="metric-box">
              <div className="metric-value">{data.metrics.totalRides || 0}</div>
              <div className="metric-label">Total Rides</div>
            </div>
            <div className="metric-box">
              <div className="metric-value">{data.metrics.cancelledRides || 0}</div>
              <div className="metric-label">Cancelled</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
