/** A centered headline with a line of detail, for loading, empty, and error states. */
const StatusNote: React.FC<{ title: string; children?: React.ReactNode; tone?: 'plain' | 'alert' }> = ({
  title,
  children,
  tone = 'plain',
}) => (
  <div className="mx-auto max-w-xl px-4 py-16 text-center" role={tone === 'alert' ? 'alert' : 'status'}>
    <p className={`display text-6xl ${tone === 'alert' ? 'text-stamp' : ''}`}>{title}</p>
    <div className="dots my-4" aria-hidden="true" />
    {children && <div className="text-ink-soft">{children}</div>}
  </div>
);

export default StatusNote;
