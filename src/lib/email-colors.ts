
import { converter, formatHex } from 'culori'
import fs from 'node:fs'
import path from 'node:path'

const cssPath = path.join(
    process.cwd(),
    'src/app/(app)/globals3.css',
)

const toRgb = converter('rgb')

const COLOR_MAP = {
    background: '--background',
    surface: '--popover',
    card: '--card',
    foreground: '--foreground',
    primary: '--primary',
    primaryForeground: '--primary-foreground',
    secondary: '--secondary',
    muted: '--muted-foreground',
    border: '--border',
    accent: '--accent',
} as const

export type EmailColors = Record<keyof typeof COLOR_MAP, string>

function extractTheme(css: string, selector: string): string {
    const start = css.indexOf(selector)

    if (start === -1) {
        throw new Error(`Theme selector not found: ${selector}`)
    }

    const open = css.indexOf('{', start)

    if (open === -1) {
        throw new Error(`Opening brace not found for: ${selector}`)
    }

    let depth = 1
    let end = open + 1

    while (end < css.length && depth > 0) {
        if (css[end] === '{') depth++
        if (css[end] === '}') depth--
        end++
    }

    if (depth !== 0) {
        throw new Error(`Unclosed CSS block: ${selector}`)
    }

    return css.slice(open + 1, end - 1)
}

function extractVariables(block: string): Record<string, string> {
    const variables: Record<string, string> = {}

    const regex = /(--[\w-]+)\s*:\s*([^;]+);/g

    for (const match of block.matchAll(regex)) {
        variables[match[1]] = match[2].trim()
    }

    return variables
}

export function getEmailColors(
    theme: 'light' | 'dark' = 'light',
): EmailColors {
    const css = fs.readFileSync(cssPath, 'utf8')

    const themeCSS = extractTheme(
        css,
        theme === 'dark' ? "[data-theme='dark']" : ':root',
    )

    const variables = extractVariables(themeCSS)
    const colors = {} as EmailColors

    for (const [key, variable] of Object.entries(COLOR_MAP)) {
        const value = variables[variable]

        if (!value) {
            throw new Error(`Missing CSS variable: ${variable}`)
        }

        const color = toRgb(value)

        if (!color) {
            throw new Error(`Invalid color value for ${variable}: ${value}`)
        }

        colors[key as keyof EmailColors] = formatHex(color)
    }

    return colors
}
