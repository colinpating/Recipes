import assert from 'node:assert/strict'
import {household} from '../household.js'
import {emptyState} from '../merge.js'
import {createCode} from '../sync.js'

// Compare-and-swap store with a controllable outage, using real client encryption.
let entry, offline=false, tamper=false, lost=false, revision=0
globalThis.fetch=async(url,init)=>{
  assert.equal(new URL(url).protocol,'https:')
  assert.equal(init.method,'POST')
  assert.equal(init.credentials,'omit')
  assert.ok(!init.body.includes('Private dish'))
  if(offline)throw Error('Disconnected')
  const {token,box,op,rev}=JSON.parse(init.body)
  if(op==='read'){
    if(!entry || token!==entry.token)return Response.json({},{status:404})
    return Response.json({rev:entry.rev,box:tamper?'corrupt':entry.rev===rev?undefined:entry.box})
  }
  if(rev!==(entry?.rev??''))return Response.json({},{status:409})
  entry={token,rev:String(++revision),box}
  if(lost){lost=false;throw Error('Dropped response')}
  return Response.json({rev:entry.rev})
}
function phone(){
  let link
  const state={data:emptyState()}
  const client=household({
    get:()=>structuredClone(state.data),
    apply:data=>{state.data=data;return true},
    validate:data=>data,
    store:{get:async()=>structuredClone(link), set:async v=>{link=structuredClone(v)}}
  })
  return Object.assign(state,client)
}
const a=phone(),b=phone()
a.data.changes.push({id:'pasta',title:'Private dish',photo:'data:image/jpeg;base64,AAAA'})
b.data.hearts.push('panya-fish')
const {code}=await a.pair()
assert.ok(!JSON.stringify(entry).includes(code))
assert.ok(!JSON.stringify(entry).includes('data:image'))
await assert.rejects(b.pair(createCode()),{code:'missing'})
await b.pair(code)
await b.sync()
await a.sync()
assert.deepEqual(a.data,b.data)
assert.equal(a.data.hearts[0],'panya-fish')
assert.ok(b.data.changes[0].photo)
offline=true
a.data.cooking.pasta={batch:2,checked:[1],progress:[0]}
b.data.groceries.push({id:'rice',text:'Rice',checked:true})
await assert.rejects(a.sync())
offline=false
await b.sync()
await a.sync()
await b.sync()
assert.deepEqual(a.data,b.data)
assert.ok(a.data.groceries[0].checked)
assert.equal(b.data.cooking.pasta.batch,2)
const before=structuredClone(b.data)
a.data.changes[0].note='First'
b.data.changes[0].note='Second'
await a.sync()
tamper=true
await assert.rejects(b.sync(),{code:'damaged'})
assert.ok(b.data.changes[0].note==='Second')
assert.deepEqual(b.data.groceries,before.groceries)
tamper=false
lost=true
await assert.rejects(b.sync())
await b.sync()
await a.sync()
assert.deepEqual(a.data,b.data)
assert.equal(a.data.changes.length,2)
await b.disconnect()
assert.equal(await b.sync(),null)
assert.equal(b.data.changes.length,2)
console.log('Verified private pairing, offline retry, conflict copies, authenticated reads and disconnect.')
