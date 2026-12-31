import assert from 'node:assert/strict'
import {emptyState, mergeState} from '../merge.js'

const state=(fields={})=>({...emptyState(),...fields})
const recipe=(id,note='',photo='')=>({id,title:id,ingredients:['1 cup rice'],steps:['Steam'],note,...photo&&{photo}})
const item=(id,checked=false)=>({id,text:id,checked,group:'Other items'})
const cook=(batch=1,checked=[],progress=[])=>({batch,checked,progress})
const rice=recipe('rice'), fish=recipe('fish'), steak=recipe('steak')
const photo='data:image/jpeg;base64,QUJD'

// First pairing of two independent installations, one from before cooking sync.
const oldPhone={changes:[rice,fish],hearts:['rice'],groceries:[item('rice')]}
const phone=state({changes:[steak,rice],hearts:['steak'],groceries:[item('soy')],cooking:{rice:cook(2)}})
const initial=mergeState(emptyState(),oldPhone,phone)
assert.deepEqual(initial,state({
  changes:[steak,rice,fish],hearts:['steak','rice'],groceries:[item('soy'),item('rice')],cooking:{rice:cook(2)}
}))
assert.deepEqual(mergeState(emptyState(),oldPhone,initial),initial)
assert.deepEqual(mergeState(phone,phone,initial),initial)
assert.deepEqual(mergeState(initial,initial,initial),initial)

// While apart, both phones changed a grocery item, favorites and cooking checks.
const base=state({...initial,cooking:{rice:cook(2,[0,1],[1])}})
const local=state({
  changes:[fish,recipe('rice','More water')],hearts:['rice','soup'],
  groceries:[item('rice',true),item('soy'),item('tofu')],cooking:{rice:cook(2,[1,2],[1,2])}
})
const remote=state({
  changes:[steak,recipe('fish','Less salt'),rice],hearts:['steak','fish'],
  groceries:[item('soy',true),item('rice'),item('oil')],cooking:{rice:cook(.5,[0,3],[0]),fish:cook(3)}
})
const inputs=structuredClone([base,local,remote])
const merged=mergeState(base,local,remote)
assert.deepEqual([base,local,remote],inputs)
assert.deepEqual(merged,state({
  changes:[recipe('fish','Less salt'),recipe('rice','More water')],hearts:['fish','soup'],
  groceries:[item('soy',true),item('rice',true),item('oil'),item('tofu')],
  cooking:{rice:cook(.5,[3,2],[0,2]),fish:cook(3)}
}))
assert.deepEqual(mergeState(base,local,merged),merged)
assert.deepEqual(mergeState(initial,emptyState(),initial),emptyState())
assert.deepEqual(mergeState(initial,initial,emptyState()),emptyState())
assert.deepEqual(mergeState(initial,emptyState(),local).groceries,[item('tofu')])
assert.deepEqual(mergeState(initial,emptyState(),local).cooking,{})
assert.deepEqual(mergeState(base,state({cooking:{rice:cook()}}),base).cooking,{rice:cook()})
assert.deepEqual(mergeState(base,local,emptyState()).changes,[recipe('rice','More water')])

// Distinct edits of the same recipe survive together and retries are idempotent.
const here=state({changes:[recipe('rice','Add sesame',photo)]})
const there=state({changes:[recipe('rice','Add egg')]})
const conflict=mergeState(initial,here,there)
assert.deepEqual(conflict.changes,[there.changes[0],{
  ...here.changes[0],id:'rice-conflict',title:'rice (conflict copy)'
}])
assert.deepEqual(mergeState(initial,here,conflict),conflict)
assert.deepEqual(mergeState(initial,here,here),here)
const reordered=state({changes:[{note:'Add sesame',...here.changes[0]}]})
assert.deepEqual(mergeState(initial,reordered,here),here)
const text=state({changes:[recipe('rice','Add sesame')]})
assert.deepEqual(mergeState(emptyState(),text,here),here)
assert.deepEqual(mergeState(emptyState(),here,text),here)
const occupied=state({changes:[...there.changes,recipe('rice-conflict')]})
const second=mergeState(initial,here,occupied)
assert.equal(second.changes[2].id,'rice-conflict-2')
assert.deepEqual(mergeState(initial,here,second),second)

const unsafe=JSON.parse('{"__proto__":{"batch":7},"constructor":{},"prototype":{}}')
const ids=Object.keys(unsafe)
const bad=state({changes:ids.map(id=>recipe(id)),groceries:ids.map(id=>item(id)),hearts:ids,cooking:unsafe})
assert.deepEqual(mergeState(emptyState(),bad,bad),emptyState())
assert.equal(Object.prototype.batch,undefined)
console.log('Verified first pairing, offline merges, cooking checks, recipe conflicts, photos and retries.')
