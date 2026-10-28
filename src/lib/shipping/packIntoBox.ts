export type PackageItem = {
    length: number // cm
    width: number // cm
    height: number // cm
    quantity: number
}

export type PackageDimensions = {
    length: number
    width: number
    height: number
    volume: number
}

type BoxItem = {
    length: number
    width: number
    height: number
}

type Placement = {
    x: number
    y: number
    z: number
    length: number
    width: number
    height: number
}

const EPSILON = 0.000001

function getOrientations(item: BoxItem): BoxItem[] {
    const dimensions = [
        [item.length, item.width, item.height],
        [item.length, item.height, item.width],
        [item.width, item.length, item.height],
        [item.width, item.height, item.length],
        [item.height, item.length, item.width],
        [item.height, item.width, item.length],
    ]

    const unique = new Map<string, BoxItem>()

    for (const [length, width, height] of dimensions) {
        unique.set(`${length}:${width}:${height}`, {
            length,
            width,
            height,
        })
    }

    return [...unique.values()]
}

function overlaps(a: Placement, b: Placement): boolean {
    return (
        a.x < b.x + b.length - EPSILON &&
        a.x + a.length > b.x + EPSILON &&
        a.y < b.y + b.width - EPSILON &&
        a.y + a.width > b.y + EPSILON &&
        a.z < b.z + b.height - EPSILON &&
        a.z + a.height > b.z + EPSILON
    )
}

function fitsAt(
    item: BoxItem,
    x: number,
    y: number,
    z: number,
    placements: Placement[],
): Placement | null {
    for (const orientation of getOrientations(item)) {
        const candidate: Placement = {
            x,
            y,
            z,
            ...orientation,
        }

        if (
            placements.some((placed) => overlaps(candidate, placed))
        ) {
            continue
        }

        return candidate
    }

    return null
}

function packItems(items: BoxItem[]): PackageDimensions | null {
    if (items.length === 0) {
        return null
    }

    // Place larger items first to improve the heuristic.
    const sorted = [...items].sort(
        (a, b) =>
            b.length * b.width * b.height -
            a.length * a.width * a.height,
    )

    const placements: Placement[] = []

    let maxLength = 0
    let maxWidth = 0
    let maxHeight = 0

    for (const item of sorted) {
        const candidates = new Set<string>(['0:0:0'])

        for (const placed of placements) {
            candidates.add(
                `${placed.x + placed.length}:${placed.y}:${placed.z}`,
            )
            candidates.add(
                `${placed.x}:${placed.y + placed.width}:${placed.z}`,
            )
            candidates.add(
                `${placed.x}:${placed.y}:${placed.z + placed.height}`,
            )
        }

        const points = [...candidates]
            .map((point) => point.split(':').map(Number))
            .sort(
                (a, b) =>
                    a[2] - b[2] ||
                    a[1] - b[1] ||
                    a[0] - b[0],
            )

        let best: Placement | null = null

        for (const [x, y, z] of points) {
            const candidate = fitsAt(item, x, y, z, placements)

            if (!candidate) {
                continue
            }

            const nextLength = Math.max(
                maxLength,
                candidate.x + candidate.length,
            )
            const nextWidth = Math.max(
                maxWidth,
                candidate.y + candidate.width,
            )
            const nextHeight = Math.max(
                maxHeight,
                candidate.z + candidate.height,
            )

            if (
                !best ||
                nextLength * nextWidth * nextHeight <
                Math.max(
                    maxLength,
                    best.x + best.length,
                ) *
                Math.max(maxWidth, best.y + best.width) *
                Math.max(maxHeight, best.z + best.height)
            ) {
                best = candidate
            }
        }

        if (!best) {
            return null
        }

        placements.push(best)

        maxLength = Math.max(maxLength, best.x + best.length)
        maxWidth = Math.max(maxWidth, best.y + best.width)
        maxHeight = Math.max(maxHeight, best.z + best.height)
    }

    return {
        length: maxLength,
        width: maxWidth,
        height: maxHeight,
        volume: maxLength * maxWidth * maxHeight,
    }
}

export function packIntoBox(
    items: PackageItem[],
    options: {
        clearanceCm?: number
        dimensionIncrementCm?: number
    } = {},
): PackageDimensions | null {
    const clearanceCm = options.clearanceCm ?? 1
    const increment = options.dimensionIncrementCm ?? 1

    if (
        !Number.isFinite(clearanceCm) ||
        clearanceCm < 0 ||
        !Number.isFinite(increment) ||
        increment <= 0
    ) {
        throw new Error('Invalid packaging options.')
    }

    const expandedItems: BoxItem[] = []

    for (const item of items) {
        if (
            !Number.isFinite(item.length) ||
            !Number.isFinite(item.width) ||
            !Number.isFinite(item.height) ||
            item.length <= 0 ||
            item.width <= 0 ||
            item.height <= 0 ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity < 1
        ) {
            throw new Error('Invalid product dimensions or quantity.')
        }

        for (let i = 0; i < item.quantity; i++) {
            expandedItems.push({
                length: item.length,
                width: item.width,
                height: item.height,
            })
        }
    }

    // Prevent unexpectedly expensive packing requests.
    if (expandedItems.length > 100) {
        throw new Error('Maximum of 100 individual items per package exceeded.')
    }

    const packed = packItems(expandedItems)

    if (!packed) {
        return null
    }

    // Add room around the packed products.
    const roundUp = (value: number) =>
        Math.ceil((value - EPSILON) / increment) * increment

    const length = roundUp(packed.length + clearanceCm * 2)
    const width = roundUp(packed.width + clearanceCm * 2)
    const height = roundUp(packed.height + clearanceCm * 2)

    return {
        length,
        width,
        height,
        volume: length * width * height,
    }
}
