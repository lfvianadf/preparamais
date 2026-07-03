'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { GpsForm } from './gps-form'

type Atleta = Database['public']['Tables']['atletas']['Row']

export function GpsLaunchDialog({ sessaoId, atletas }: { sessaoId: string; atletas: Atleta[] }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-1.5 h-4 w-4" /> Lançar GPS
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Lançar dados de GPS</DialogTitle>
        </DialogHeader>
        <GpsForm sessaoId={sessaoId} atletas={atletas} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
