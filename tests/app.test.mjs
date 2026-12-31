import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const html = fs.readFileSync('index.html','utf8')
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest'))
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.start_url, './')
assert.equal(manifest.scope, './')
assert.match(html, /rel="manifest" href=".\/manifest.webmanifest"/)
const touch = html.match(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/)[1]
for(const {src, sizes} of [...manifest.icons, {src:touch, sizes:'180x180'}]){
  const png = fs.readFileSync(src)
  assert.equal(png.subarray(1,4).toString(), 'PNG')
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20), sizes)
}

// Exercise the real install, activation and fetch handlers under a nested Pages URL.
const scope = 'https://example.org/hub/recipes/'
const events = {}
const store = new Map()
const old = 'table-for-two:'+scope+':old'
const removed = []
let offline = false
async function fetch(request){
  if(offline)throw TypeError('Offline')
  assert.ok(request.url.startsWith(scope))
  const name = request.url.slice(scope.length).split('?')[0]
  return new Response(fs.readFileSync(name || 'index.html'))
}
const cache = {
  async addAll(requests){
    for(const request of requests)store.set(request.url,await fetch(request))
  },
  async match(key){return store.get(key)?.clone()},
  async put(key,res){store.set(key,res)}
}
vm.runInNewContext(fs.readFileSync('sw.js','utf8'), {
  Request, URL, fetch, AbortController, setTimeout, clearTimeout,
  self:{
    registration:{scope}, addEventListener:(key,fn)=>events[key]=fn,
    skipWaiting(){}, clients:{claim(){}}
  },
  caches:{
    open:async()=>cache, keys:async()=>[old,'another-project'],
    delete:async key=>removed.push(key)
  }
})
for(const name of ['install','activate']){
  let task
  events[name]({waitUntil:p=>task=p})
  await task
}
assert.deepEqual(removed,[old])
function handle(path,method='GET'){
  let result
  events.fetch({request:new Request(new URL(path,scope),{method}),respondWith:p=>result=p})
  return result
}
for(const name of ['../','../other-app/app.js','https://example.net/book.json','private.json']){
  assert.equal(handle(name),undefined)
}
assert.equal(handle('book.json','POST'),undefined)
offline = true
assert.equal(await (await handle('index.html?version=old')).text(),html)
assert.equal(await (await handle('./')).text(),html)
const book = await (await handle('book.json?v=1')).json()
const modules = fs.readFileSync('cookbook.js','utf8') + '\n' + fs.readFileSync('household.js','utf8')
const resources = [
  ...Array.from(html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g), m=>m[1]),
  ...Array.from(modules.matchAll(/from '(\.\/[^']+)'/g),m=>m[1]),
  ...book.recipes.filter(d=>d.image).map(d=>'assets/'+d.image+'.webp'),
  ...manifest.icons.map(icon=>icon.src),'assets/sf.webp','assets/honolulu.webp'
]
for(const file of resources)assert.ok((await handle(file))?.ok,file)
console.log('Verified install icons, scoped cache cleanup and offline access to',store.size,'files.')
