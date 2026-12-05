'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'

type InventoryResponse = {
  inventory: number
}

export function LiveInventoryField() {
  const { id } = useDocumentInfo()

  const [inventory, setInventory] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInventory = useCallback(async () => {
    if (!id) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `/api/products/${encodeURIComponent(String(id))}/live-inventory`,
        {
          cache: 'no-store',
          credentials: 'include',
        },
      )

      if (!response.ok) {
        throw new Error('Unable to fetch current inventory.')
      }

      const data: InventoryResponse = await response.json()

      if (typeof data.inventory !== 'number') {
        throw new Error('Invalid inventory response.')
      }

      setInventory(data.inventory)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void fetchInventory()
  }, [fetchInventory])

  return (
    <div className="field-type">
      <label className="field-label">Current Available Stock</label>

      <div className="flex items-center gap-3">
        <div className="field-type__wrap flex-1">
          <div className="field-type__input">
            {loading && inventory === null ? 'Loading...' : inventory !== null ? inventory : '—'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchInventory()}
          disabled={loading || !id}
          className="btn btn--style-secondary btn--size-small"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="mt-2 text-sm text-error">{error}</div>}

      <div className="field-description">
        Live inventory from the main product document. This value is read-only and does not modify
        product stock.
      </div>
    </div>
  )
}
