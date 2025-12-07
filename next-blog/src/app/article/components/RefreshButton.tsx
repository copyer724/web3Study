'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'

export function RefreshButton() {
  const router = useRouter()

  const handleRefresh = () => {
    router.refresh()
  }

  return (
    <Button onClick={handleRefresh} variant="outline" className="gap-2">
      <RefreshCw className="h-4 w-4" />
      刷新页面
    </Button>
  )
}

