import { UserError } from '../../errors'

const API = 'https://api.apify.com/v2'
const TIMEOUT_SECONDS = 280

export interface ApifyClient {
  /** Runs an actor and returns its rows. */
  run: (actor: string, input: object) => Promise<unknown[]>
  /** Credit left this month, in US dollars. */
  remainingCredit: () => Promise<number>
}

interface LimitsResponse {
  data: { current: { monthlyUsageUsd: number }; limits: { maxMonthlyUsageUsd: number } }
}

export function createApifyClient(token: string, request: typeof fetch = fetch): ApifyClient {
  const call = async (path: string, init: RequestInit = {}): Promise<unknown> => {
    const response = await request(`${API}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    })
    if (!response.ok) {
      const reason = (await response.text()).slice(0, 200)
      throw new UserError(`Apify refused the request (${response.status}): ${reason}`)
    }
    return response.json()
  }

  return {
    run: async (actor, input) => {
      const path = `/acts/${encodeURIComponent(actor)}/run-sync-get-dataset-items?timeout=${TIMEOUT_SECONDS}`
      const rows = await call(path, { method: 'POST', body: JSON.stringify(input) })
      if (!Array.isArray(rows)) throw new Error(`Apify actor ${actor} did not return a list.`)
      return rows
    },
    remainingCredit: async () => {
      const { data } = (await call('/users/me/limits')) as LimitsResponse
      return data.limits.maxMonthlyUsageUsd - data.current.monthlyUsageUsd
    },
  }
}
