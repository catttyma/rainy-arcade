// The way back, in both eras. Which place leads where: see place.js; every place can also be chosen from the list on the page.
import {place} from '../place.js'
export async function exits(ctx){const {plan}=await import(`./${place.id}-plan.js`);ctx.use({id:'leave',zone:plan.exit.zone,label:'回老街',act:()=>ctx.shared.leave?.('street')})}
