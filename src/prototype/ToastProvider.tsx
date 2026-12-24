import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'

import { haptic } from '@/lib/haptics'
import { cn } from '@/lib/utils'

type Toast = { id: number; message: string; type: 'success' | 'error' | 'info'; leaving?: boolean }

const ToastContext = createContext<{ toast: (message: string, type?: Toast['type']) => void } | null>(null)

const icons = { success: CircleCheck, error: CircleAlert, info: Info }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Toast | null>(null)

  const toast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now()
    if (type !== 'info') haptic(type === 'error' ? [20, 60, 20] : 12)
    setCurrent({ id, message, type })
    setTimeout(() => setCurrent((t) => (t?.id === id ? { ...t, leaving: true } : t)), 2400)
    setTimeout(() => setCurrent((t) => (t?.id === id ? null : t)), 2700)
  }, [])

  const value = useMemo(() => ({ toast }), [toast])
  const Icon = current && icons[current.type]

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 top-14 z-50 flex justify-center px-4">
        {current && Icon && (
          <div key={current.id} className={cn('pop flex max-w-full items-center gap-2 rounded-full bg-ink px-4 py-3 text-[14px] font-medium text-white shadow-lg transition-[opacity,transform] duration-300', current.leaving && '-translate-y-2 opacity-0')}>
            <Icon className={cn('size-4 shrink-0', current.type === 'error' ? 'text-[#ff9d9d]' : 'text-mint')} />
            {current.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
