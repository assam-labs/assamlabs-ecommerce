import config from '@payload-config'
import 'dotenv/config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })

const user = await payload.find({
    collection: 'users',
    limit: 2,
})

if (!user.docs[0]) {
    throw new Error('No user found')
}

await payload.update({
    collection: 'users',
    id: user.docs[0].id,
    data: {
        password: '12345678',
    },
})

console.log(`Password reset for ${user.docs[0].email}`)
process.exit(0)