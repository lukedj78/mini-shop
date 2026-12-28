import { localDev } from 'eve/channels/auth'
import { eveChannel } from 'eve/channels/eve'
import { shopSession } from '../lib/identity'

// `localDev` answers only on a development server: it lets the evals in.
export default eveChannel({ auth: [shopSession, localDev()] })
