export default function TopBar({ kicker, children, right }) {
  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="kicker">{kicker}</span>
        <h1 className="page-title">{children}</h1>
      </div>
      {right}
    </header>
  );
}
