// OWNER: lead. Ground, walls and the way out of this place; numbers in roofs-plan.js. Things one can use belong to the modules that draw them.
import {ground} from './place-ground.js'
import {plan} from './roofs-plan.js'
export const build=async ctx=>ground(ctx,plan)
export {exits} from './place-ways.js'
export {plan}
