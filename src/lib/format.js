// Money from the API is in cents.
export const formatMoney = cents => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format((cents || 0) / 100)

const labels = {
  PENDING: 'Në pritje', CONFIRMED: 'Konfirmuar', PROCESSING: 'Në përgatitje', SHIPPED: 'Dërguar',
  DELIVERED: 'Dorëzuar', CANCELLED: 'Anuluar', REFUNDED: 'Rimbursuar', PAID: 'Paguar'
}
export const statusLabel = status => labels[status] || status
