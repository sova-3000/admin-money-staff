'use client'

import { useQuery } from '@tanstack/react-query'

export function useUserEarnings(userId: string) {
  const dailyEarnings = useQuery({
    queryKey: ['user-daily-earnings', userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}/earnings?type=daily`)
      if (!response.ok) {
        throw new Error('Failed to fetch daily earnings')
      }
      return response.json()
    }
  })

  const monthlyEarnings = useQuery({
    queryKey: ['user-monthly-earnings', userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}/earnings?type=monthly`)
      if (!response.ok) {
        throw new Error('Failed to fetch monthly earnings')
      }
      return response.json()
    }
  })

  return {
    dailyEarnings,
    monthlyEarnings
  }
}
