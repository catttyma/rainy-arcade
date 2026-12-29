// OWNER: props and interaction. Tea table and brewing, lanterns, bell, cat, loose stools and baskets; both eras.
import {translate} from '../app/ui.js'
import {buildLanterns} from './tea-props-lantern.js'
import {buildTea} from './tea-props-tea.js'
import {buildBell,buildCat,buildLoose} from './tea-props-life.js'
translate({'溫壺':'Warm the pot','注水':'Pour the water','倒茶':'Pour the tea','點燈籠':'Light the lantern','輕推燈籠':'Nudge the lantern','搖銅鈴':'Ring the bell','摸貓':'Stroke the cat'})
export async function build(ctx){
  buildTea(ctx);buildLanterns(ctx);buildBell(ctx);buildCat(ctx);buildLoose(ctx)}
