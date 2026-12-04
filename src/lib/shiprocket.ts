
const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'

let cachedToken: string | null = null
let tokenExpiresAt = 0

export function hasShiprocketCredentials(): boolean {
    return Boolean(
        process.env.SHIPROCKET_EMAIL &&
        process.env.SHIPROCKET_PASSWORD,
    )
}

export async function getShiprocketToken(): Promise<string> {
    if (cachedToken && Date.now() < tokenExpiresAt) {
        return cachedToken
    }

    const email = process.env.SHIPROCKET_EMAIL
    const password = process.env.SHIPROCKET_PASSWORD

    if (!email || !password) {
        throw new Error('Shiprocket credentials are missing.')
    }

    const response = await fetch(`${SHIPROCKET_API}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
        cache: 'no-store',
    })

    const responseText = await response.text()

    if (!response.ok) {
        console.error(
            'Shiprocket authentication error:',
            response.status,
            responseText,
        )

        throw new Error(`Shiprocket authentication failed (${response.status}).`)
    }

    const data = JSON.parse(responseText) as { token?: string }

    if (!data.token) {
        throw new Error('Shiprocket did not return an authentication token.')
    }

    cachedToken = data.token

    // Shiprocket tokens are typically valid for 10 days.
    // Cache for 9 days to reduce the chance of using an expired token.
    tokenExpiresAt = Date.now() + 9 * 24 * 60 * 60 * 1000

    return cachedToken
}
