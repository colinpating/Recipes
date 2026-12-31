import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {icon as i} from '../icons.js'
import {scaleLine,scaledIngredient} from '../scale.js'

// Run the real routing, filtering and editor code with a minimal document.
const book=JSON.parse(fs.readFileSync('book.json','utf8'))
const dessert=book.recipes.find(r=>r.id==='3077b2b7-bd12-427f-8235-a958c3c4c568')
assert.equal(dessert?.collection,'Desserts')
assert.equal(dessert.image,'laloma')
const nodes={}
function element(key){
  return nodes[key]??={addEventListener(){},close(){this.open=false},showModal(){this.open=true}}
}
const location=new URL('https://example.org/recipes/#recipes?collection=Desserts')
const local={
  id:dessert.id,title:'Laloma Delight Recipe',collection:'Classics',image:'',
  ingredients:['2 cups flour'],steps:['Keep the family variation.'],
  photo:'data:image/jpeg;base64,AAAA',note:'Keep this private note.'
}
const saved=JSON.stringify(local)
const context=vm.createContext({
  book,local,location,URL,URLSearchParams,TextEncoder,TextDecoder,btoa,atob,i,scaleLine,scaledIngredient,
  document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){}},
  window:{scrollTo(){}},history:{replaceState(_state,_title,url){location.href=url}},
  localStorage:{getItem(){return null},setItem(){assert.fail('Viewing an older recipe wrote to storage')}}
})
const run=code=>vm.runInContext(code,context)
run(fs.readFileSync('cookbook.js','utf8').replace(/^import .*$/gm,'').replace(/\ninit\(\)\s*$/,''))
run('base=makeModel(book); route()')
assert.match(element('#controls').innerHTML,/aria-pressed="true">Desserts/)
assert.match(element('#results').innerHTML,/assets\/laloma\.webp/)
assert.doesNotMatch(element('#results').innerHTML,/Panya Fish/)
assert.equal(run('makeModel({recipes:[],ideas:{Classics:[],"Mix Ups":[]}}).length'),0)
assert.equal(run('query="Loma Delight"; subset().some(r=>r.id===local.id)'),true)
run('editor()')
assert.match(element('#sheet').innerHTML,/<option selected>Desserts<\/option>/)
run('setCategory(0)')
assert.equal(location.hash,'#recipes')
run('setCategory(filters.indexOf("Desserts"))')
assert.equal(location.hash,'#recipes?collection=Desserts')

run('data.changes=[local]')
assert.equal(run('catalog().filter(r=>r.id===local.id).length'),1)
const view=run('find(local.id)')
assert.equal(view.title,dessert.title)
assert.equal(view.collection,'Desserts')
for(const key of ['ingredients','steps','photo','note']) assert.deepEqual(view[key],local[key])
assert.equal(run('readRecipe(find(local.id)).image'),'laloma')
assert.equal(run('publishedVersion({...local,image:"laloma"}).collection'),'Classics')
run('location.hash="shared/"+pack(local); route()')
assert.match(element('#main').innerHTML,/Desserts · Shared recipe/)
assert.match(element('#main').innerHTML,/assets\/laloma\.webp/)
assert.equal(JSON.stringify(local),saved)
console.log('Verified dessert filters, editor, shared previews and preservation of private edits.')
assert.equal(scaledIngredient('1 package (3 oz) lemon Jell-O',2,dessert.id),'2 packages (3 oz) lemon Jell-O')
assert.equal(scaledIngredient('3 packages (3 oz each) lime Jell-O',2,dessert.id),'6 packages (3 oz each) lime Jell-O')
assert.equal(scaledIngredient('1½ blocks butter, softened',2,dessert.id),'3 blocks butter, softened')
assert.equal(scaledIngredient('½ cup chopped walnuts or macadamia nuts',2,dessert.id),'1 cup chopped walnuts or macadamia nuts')

// If the live feed is down, a returning reader can still get a newer GitHub copy.
const response=title=>Response.json({version:1,recipes:[{...dessert,title}]})
let cached='Old recipe'
Object.assign(context,{AbortSignal,Response,caches:{open:async()=>({
  match:async()=>response(cached),
  put:async(_url,res)=>{cached=(await res.json()).recipes[0].title}
})},fetch:async url=>{
  if(url.startsWith('https://raw.githubusercontent.com/'))return response('Updated recipe')
  throw Error('service unavailable')
}})
assert.equal((await run('publicEdits()'))[0].title,'Updated recipe')
context.fetch=async()=>{throw Error('offline')}
assert.equal((await run('publicEdits()'))[0].title,'Updated recipe')
