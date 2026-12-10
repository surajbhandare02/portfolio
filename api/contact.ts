import { createContactHandler, productionServices } from '../server/contact.js'

export default createContactHandler(productionServices(process.env), process.env.VERCEL ? 'vercel' : 'local')

