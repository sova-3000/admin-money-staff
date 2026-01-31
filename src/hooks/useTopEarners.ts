'use client'

import { useQuery } from '@tanstack/react-query'

interface DateRange {
  startDate?: string
  endDate?: string
}

export function useTopEarners(limit = 20, dateRange?: DateRange) {
  return useQuery({
    queryKey: ['top-earners', limit, dateRange?.startDate, dateRange?.endDate],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', limit.toString())
      if (dateRange?.startDate) {
        params.append('startDate', dateRange.startDate)
      }
      if (dateRange?.endDate) {
        params.append('endDate', dateRange.endDate)
      }

      const response = await fetch(`/api/admin/top-earners?${params.toString()}`)
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Failed to fetch top earners' }))
        throw new Error(error.error || 'Failed to fetch top earners')
      }
      const data = await response.json()
      return Array.isArray(data) ? data : []
    }
  })
}
