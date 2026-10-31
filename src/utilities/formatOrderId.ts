// src/utilities/formatOrderId.ts

const ORDER_ID_OFFSET = 672_500_000

export function formatOrderId(id: number | string): string {
    const numericId = Number(id)

    if (!Number.isSafeInteger(numericId) || numericId < 0) {
        throw new Error('Invalid order ID')
    }

    return `ASL-${ORDER_ID_OFFSET + numericId}`
}