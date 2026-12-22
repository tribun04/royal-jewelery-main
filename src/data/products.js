export const categories = ['Të gjitha', 'Unaza', 'Qafore', 'Varëse', 'Byzylykë', 'Vathë']
export const formatPrice = value => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(value)
