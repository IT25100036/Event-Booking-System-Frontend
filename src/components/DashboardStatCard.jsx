const DashboardStatCard = ({ title, value, icon, color = 'var(--primary-accent)' }) => {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: `${color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: color }}>
        {icon}
      </div>
      <div>
        <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 'normal' }}>{title}</h3>
        <p className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{value}</p>
      </div>
    </div>
  );
};

export default DashboardStatCard;
