import {readFile, writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

const endpoint='https://table-for-two-pantry-sync.cpdodger.chatgpt.site/v1/recipes'
const destination=new URL('../published.json',import.meta.url)
const maxBytes=8*1024*1024
const keys=['id','title','collection','image','minutes','servings','estimated','timingStep',
  'ingredients','steps','note','credit','source','extraCredit','extraSource']
const images=['','fish','stew','louie','curry','lamb','sukiyaki','shoyu','steak','yellow-curry','kofte','laloma','salmon-bowls']
const text=(s,max)=>typeof s==='string' && s.length<=max && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s)
const lines=a=>Array.isArray(a) && a.length<=250 && a.every(s=>text(s,4000) && s.trim())
const only=(obj,allowed)=>obj && typeof obj==='object' && !Array.isArray(obj) &&
  Object.keys(obj).every(key=>allowed.includes(key))
const link=s=>{
  if(!text(s,3000))return false
  if(!s)return true
  try{
    const url=new URL(s)
    return ['https:','http:'].includes(url.protocol) && !url.username && !url.password
  }catch{return false}
}

function valid(r){
  return only(r,keys) && text(r.id,160) && /^[\p{L}\p{N}-]+$/u.test(r.id) &&
    r.id!=='prototype' && !Object.hasOwn(Object.prototype,r.id) &&
    text(r.title,120) && r.title.trim() && ['Classics','Mix Ups','Desserts'].includes(r.collection) &&
    lines(r.ingredients) && r.ingredients.some(s=>!/^#\s+\S/.test(s.trim())) && lines(r.steps) &&
    [r.minutes,r.servings].every(n=>n==null || (Number.isFinite(n) && n>0 && n<=100000)) &&
    (r.timingStep==null || (Number.isInteger(r.timingStep) && r.timingStep>0 && r.timingStep<=r.steps.length)) &&
    (r.estimated===undefined || typeof r.estimated==='boolean') &&
    (r.image===undefined || images.includes(r.image)) &&
    (r.note===undefined || text(r.note,4000)) &&
    [r.credit,r.extraCredit].every(s=>s===undefined || text(s,120)) &&
    [r.source,r.extraSource].every(s=>s===undefined || link(s))
}

function validate(feed){
  if(!only(feed,['version','recipes']) || feed.version!==1 || !Array.isArray(feed.recipes)){
    throw Error('Invalid publication format')
  }
  const ids=new Set()
  for(const r of feed.recipes){
    if(!valid(r) || ids.has(r.id))throw Error('Invalid or duplicate public recipe')
    ids.add(r.id)
  }
  return feed.recipes
}

function parse(input){
  // Never echo untrusted response text to the Actions log.
  try{return JSON.parse(input)}catch{throw Error('Invalid recipe JSON')}
}

export async function getFeed(request=fetch){
  const res=await request(endpoint,{headers:{Accept:'application/json'},redirect:'error',
    credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(25000)})
  if(res.status===404 || res.status===204)return null
  if(res.status!==200)throw Error('Recipe service returned HTTP '+res.status)
  if(!res.body)return null
  let size=0
  const chunks=[]
  for await(const chunk of res.body){
    size+=chunk.byteLength
    if(size>maxBytes)throw Error('Recipe feed exceeds size limit')
    chunks.push(chunk)
  }
  const input=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks))
  if(!input.trim())return null
  const feed=parse(input)
  return validate(feed).length ? feed : null
}

export function publication(previous,feed){
  if(!feed || !validate(feed).length)return previous
  const existing=previous===null?[]:validate(parse(previous))
  // A partial update never removes an earlier recipe. Keep existing row order
  // and normalize field order so equivalent updates produce the same file.
  const rows=new Map([...existing,...feed.recipes].map(r=>[r.id,r]))
  const recipes=[...rows.values()].map(r=>Object.fromEntries(
    keys.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])))
  const output=JSON.stringify({version:1,recipes},null,2)+'\n'
  if(Buffer.byteLength(output)>maxBytes)throw Error('Publication exceeds size limit')
  return output
}

async function main(){
  const feed=await getFeed()
  if(!feed)return
  const previous=await readFile(destination,'utf8').catch(error=>{
    if(error.code==='ENOENT')return null
    throw error
  })
  const next=publication(previous,feed)
  if(next!==previous)await writeFile(destination,next)
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url)await main()
