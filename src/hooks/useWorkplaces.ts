'use client'

import { useQuery } from '@tanstack/react-query'

interface WorkplacesFilters {
  city?: string | null
  position?: string | null
  search?: string
}

export function useWorkplaces(filters: WorkplacesFilters = {}) {
  return useQuery({
    queryKey: ['workplaces', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.city) params.append('city', filters.city)
      if (filters.position) params.append('position', filters.position)
      if (filters.search) params.append('search', filters.search)

      const response = await fetch(`/api/admin/workplaces?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch workplaces')
      }
      return response.json()
    }
  })
}
