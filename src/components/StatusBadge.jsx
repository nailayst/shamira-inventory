const variants = {
  Aman: 'success',
  Menipis: 'warning',
  Habis: 'danger',
  Menunggu: 'warning',
  Disetujui: 'success',
  Ditolak: 'danger',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge badge-${variants[status] || 'neutral'}`}>
      {status}
    </span>
  )
}