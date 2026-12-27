import type { ReviewSummary } from '../domain/types'

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 2 }).format(
    amount,
  )

export const formatPercentage = (share: number) => `${Math.round(share * 100)}%`

export const describeComplaints = ({ complaints, recentCount }: ReviewSummary) =>
  complaints.map(
    ({ theme, count, lastSeen }) =>
      `${theme}: ${count} of ${recentCount} reviews${lastSeen ? `, last on ${lastSeen}` : ''}`,
  )
