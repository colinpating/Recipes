import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {getFeed,publication} from '../scripts/publish.mjs'

const {recipes}=JSON.parse(await readFile(new URL('../book.json',import.meta.url),'utf8'))
const feed=(...recipes)=>({version:1,recipes})
const a=recipes[0], b=recipes[1]
const first=publication(null,feed(...recipes))
assert.deepEqual(JSON.parse(first),feed(...recipes))
assert.equal(publication(first,feed()),first)
assert.equal(publication(first,null),first)
assert.equal(publication(first,feed(b,a)),first)

const edited={...a,note:'Try lime next time.\n\n${EXAMPLE} ::notice:: $HOME'}
const added={id:'new-dish',title:'Rice',collection:'Classics',ingredients:['1 cup rice'],steps:[]}
const update=publication(first,feed(edited,added))
assert.deepEqual(JSON.parse(update),feed(edited,...recipes.slice(1),added))
assert.equal(publication(update,feed(added,edited)),update)
assert.throws(()=>publication('invalid',feed(a)))
for(const invalid of [
  {version:2,recipes:[a]}, {version:1,recipes:'bad'}, {...feed(a),groceries:[]}, feed(a,a),
  ...[{photo:'private'},{hearts:[]},{source:'javascript:alert(1)'},{source:'https://user:secret@example.com'},
    {id:'__proto__'},{image:'../../file'},{title:4},{ingredients:['# Section']},{steps:[null]},
    {estimated:'false'},{note:'a'.repeat(4001)},{timingStep:100000},{collection:'Invalid'}]
    .map(patch=>feed(edited,{...b,...patch}))
])assert.throws(()=>publication(first,invalid))

const get=(input,status=200)=>getFeed(async(url,opts)=>{
  assert.equal(url,'https://table-for-two-pantry-sync.cpdodger.chatgpt.site/v1/recipes')
  assert.equal(opts.redirect,'error')
  assert.equal(opts.credentials,'omit')
  assert.deepEqual(opts.headers,{Accept:'application/json'})
  return new Response(input,{status})
})
assert.deepEqual(await get(JSON.stringify(feed(edited))),feed(edited))
assert.equal(await get('',404),null)
assert.equal(await get(null,204),null)
assert.equal(await get(null),null)
assert.equal(await get(''),null)
assert.equal(await get(JSON.stringify(feed())),null)
await assert.rejects(get('broken'),/Invalid recipe JSON/)
await assert.rejects(get('error',503),/HTTP 503/)
await assert.rejects(get(JSON.stringify(feed(a,a))),/duplicate/)
await assert.rejects(get(' '.repeat(8*1024*1024+1)),/size limit/)
console.log('Verified public recipe publication, merging, repeat runs and rejected feeds.')
