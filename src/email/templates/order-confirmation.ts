
import { getEmailColors } from '@/lib/email-colors'

export interface OrderConfirmationItem {
    name: string
    variant?: string | null
    quantity: number
    unitPrice: string
    total: string
}

export interface OrderConfirmationEmailProps {
    siteName: string
    websiteUrl?: string | null
    logo?: string | null

    customerName: string
    orderId: string
    orderDate: string

    items: OrderConfirmationItem[]

    subtotal: string
    shipping: string
    discount?: string | null
    total: string

    shippingAddress?: string | null
    orderUrl?: string | null
}

// const COLORS = {
//     background: '#F5F7ED',
//     surface: '#FFFFFF',
//     card: '#E8EEDC',
//     foreground: '#26382B',
//     primary: '#315C3D',
//     primaryForeground: '#FFFFFF',
//     secondary: '#D5E5C8',
//     muted: '#6B806D',
//     border: '#C9D8C3',
//     accent: '#BFE8D0',
// }

const COLORS = getEmailColors('light')

const escapeHTML = (value: string): string =>
    value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        }

        return entities[character]
    })

/**
 * Only allow absolute HTTPS URLs for externally loaded images and links.
 */
const safeHTTPSUrl = (value?: string | null): string | null => {
    if (!value) return null

    try {
        const url = new URL(value)

        if (url.protocol !== 'https:') return null

        return escapeHTML(url.toString())
    } catch {
        return null
    }
}

export function orderConfirmationEmail({
    siteName,
    websiteUrl = null,
    logo = null,
    customerName,
    orderId,
    orderDate,
    items,
    subtotal,
    shipping,
    discount,
    total,
    shippingAddress,
    orderUrl,
}: OrderConfirmationEmailProps) {
    const safeSiteName = escapeHTML(siteName)
    const safeCustomerName = escapeHTML(customerName)
    const safeOrderId = escapeHTML(orderId)

    const safeLogo = safeHTTPSUrl(logo)
    const safeWebsiteUrl = safeHTTPSUrl(websiteUrl)
    const safeOrderUrl = safeHTTPSUrl(orderUrl)

    const brand = safeLogo
        ? `<img
        src="${safeLogo}"
        alt="${safeSiteName}"
        width="150"
        style="display:block;max-width:150px;max-height:48px;width:auto;height:auto;border:0;"
      />`
        : `<span style="font-size:22px;font-weight:700;letter-spacing:-0.5px;color:${COLORS.foreground};">
        ${safeSiteName}
      </span>`

    const itemRows = items
        .map(
            (item) => `
        <tr>
          <td style="padding:16px 12px 16px 0;border-bottom:1px solid ${COLORS.border};">
            <div style="font-size:14px;font-weight:600;color:${COLORS.foreground};">
              ${escapeHTML(item.name)}
            </div>

            ${item.variant
                    ? `<div style="margin-top:4px;font-size:12px;color:${COLORS.muted};">
                    ${escapeHTML(item.variant)}
                  </div>`
                    : ''
                }

            <div style="margin-top:4px;font-size:12px;color:${COLORS.muted};">
              Qty: ${item.quantity}
            </div>

            <div style="margin-top:4px;font-size:12px;color:${COLORS.muted};">
              ${escapeHTML(item.unitPrice)} each
            </div>
          </td>

          <td align="right" style="padding:16px 0;border-bottom:1px solid ${COLORS.border};font-size:14px;font-weight:600;color:${COLORS.foreground};white-space:nowrap;">
            ${escapeHTML(item.total)}
          </td>
        </tr>
      `,
        )
        .join('')

    const discountRow = discount
        ? `
      <tr>
        <td style="padding:8px 0;font-size:13px;color:${COLORS.muted};">
          Discount
        </td>

        <td align="right" style="padding:8px 0;font-size:13px;color:${COLORS.primary};">
          -${escapeHTML(discount)}
        </td>
      </tr>
    `
        : ''

    const addressSection = shippingAddress
        ? `
      <tr>
        <td style="padding:24px 32px 0;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:${COLORS.muted};">
            Shipping address
          </div>

          <div style="margin-top:10px;font-size:14px;line-height:1.7;color:${COLORS.foreground};">
            ${escapeHTML(shippingAddress).replace(/\n/g, '<br />')}
          </div>
        </td>
      </tr>
    `
        : ''

    const orderButton = safeOrderUrl
        ? `
      <tr>
        <td align="center" style="padding:28px 32px 0;">
          <a
            href="${safeOrderUrl}"
            style="display:inline-block;padding:14px 28px;background:${COLORS.primary};color:${COLORS.primaryForeground};font-size:14px;font-weight:600;text-decoration:none;border-radius:6px;"
          >
            View your order
          </a>
        </td>
      </tr>
    `
        : ''

    const websiteLink = safeWebsiteUrl
        ? `
      <p style="margin:12px 0 0;font-size:13px;text-align:center;">
        <a
          href="${safeWebsiteUrl}"
          style="color:${COLORS.primary};font-weight:600;text-decoration:none;"
        >
          Visit our website
        </a>
      </p>
    `
        : ''

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>Order confirmation - ${safeOrderId}</title>
</head>

<body style="margin:0;padding:0;background:${COLORS.background};font-family:Arial,Helvetica,sans-serif;color:${COLORS.foreground};">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.background};">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:${COLORS.surface};border:1px solid ${COLORS.border};border-radius:10px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid ${COLORS.border};">
              ${brand}
            </td>
          </tr>

          <!-- Confirmation message -->
          <tr>
            <td style="padding:36px 32px 24px;">

              <div style="display:inline-block;padding:7px 12px;background:${COLORS.accent};border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.5px;color:${COLORS.primary};text-transform:uppercase;">
                Order confirmed
              </div>

              <h1 style="margin:20px 0 10px;font-size:27px;line-height:1.3;font-weight:700;letter-spacing:-0.7px;color:${COLORS.foreground};">
                Thank you, ${safeCustomerName}!
              </h1>

              <p style="margin:0;font-size:14px;line-height:1.7;color:${COLORS.muted};">
                Your order has been successfully placed. We're getting everything ready for you.
              </p>

            </td>
          </tr>

          <!-- Order reference -->
          <tr>
            <td style="padding:0 32px 28px;">

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.card};border-radius:8px;">
                <tr>
                  <td style="padding:18px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.7px;text-transform:uppercase;color:${COLORS.muted};">
                      Order number
                    </div>

                    <div style="margin-top:6px;font-size:18px;font-weight:700;color:${COLORS.foreground};">
                      #${safeOrderId}
                    </div>
                  </td>

                  <td align="right" style="padding:18px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.7px;text-transform:uppercase;color:${COLORS.muted};">
                      Order date
                    </div>

                    <div style="margin-top:6px;font-size:13px;font-weight:600;color:${COLORS.foreground};">
                      ${escapeHTML(orderDate)}
                    </div>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Items -->
          <tr>
            <td style="padding:0 32px;">

              <h2 style="margin:0 0 12px;font-size:17px;font-weight:700;color:${COLORS.foreground};">
                Order summary
              </h2>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${itemRows}
              </table>

            </td>
          </tr>

          <!-- Totals -->
          <tr>
            <td style="padding:24px 32px 0;">

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

                <tr>
                  <td style="padding:8px 0;font-size:13px;color:${COLORS.muted};">
                    Subtotal
                  </td>

                  <td align="right" style="padding:8px 0;font-size:13px;color:${COLORS.foreground};">
                    ${escapeHTML(subtotal)}
                  </td>
                </tr>

                <tr>
                  <td style="padding:8px 0;font-size:13px;color:${COLORS.muted};">
                    Shipping
                  </td>

                  <td align="right" style="padding:8px 0;font-size:13px;color:${COLORS.foreground};">
                    ${escapeHTML(shipping)}
                  </td>
                </tr>

                ${discountRow}

                <tr>
                  <td colspan="2" style="padding-top:12px;border-top:1px solid ${COLORS.border};"></td>
                </tr>

                <tr>
                  <td style="padding:8px 0;font-size:16px;font-weight:700;color:${COLORS.foreground};">
                    Total
                  </td>

                  <td align="right" style="padding:8px 0;font-size:20px;font-weight:700;color:${COLORS.primary};">
                    ${escapeHTML(total)}
                  </td>
                </tr>

              </table>

            </td>
          </tr>

          <!-- Shipping address -->
          ${addressSection}

          <!-- CTA -->
          ${orderButton}

          <!-- Footer -->
          <tr>
            <td style="padding:32px;border-top:1px solid ${COLORS.border};">
              <p style="margin:0;font-size:13px;line-height:1.7;text-align:center;color:${COLORS.muted};">
                Thank you for shopping with
                <strong style="color:${COLORS.foreground};">${safeSiteName}</strong>.
              </p>

              ${websiteLink}

              <p style="margin:10px 0 0;font-size:11px;line-height:1.6;text-align:center;color:${COLORS.muted};">
                This is an automated order confirmation email. Please do not reply directly to this message.
              </p>
            </td>
          </tr>

        </table>

        <p style="margin:20px 0 0;font-size:11px;color:${COLORS.muted};text-align:center;">
          &copy; ${new Date().getFullYear()} ${safeSiteName}. All rights reserved.
        </p>

      </td>
    </tr>
  </table>

</body>
</html>
  `

    return {
        subject: `Order confirmed - #${orderId}`,
        html,
    }
}
