import assert from 'node:assert/strict'
import fs from 'node:fs'
import {scaledIngredient as scale} from '../scale.js'
const book = JSON.parse(fs.readFileSync('book.json','utf8'))
const names = new Set([...book.recipes.map(r=>r.title), ...Object.values(book.ideas).flat()])
assert.equal(names.size,book.recipes.length+Object.values(book.ideas).flat().length)
assert.equal(new Set(book.recipes.map(r=>r.id)).size,book.recipes.length)
for (const r of book.recipes) {
  assert.ok(book.ideas[r.collection])
  if(r.image) assert.ok(fs.existsSync('assets/'+r.image+'.webp'))
  for (const line of r.ingredients) assert.equal(scale(line,1,r.id),line)
}
const batch=(id,k)=>book.recipes.find(r=>r.id===id).ingredients.map(s=>scale(s,k,id))
assert.ok(batch('chicken-curry',.5).includes('2¾ cups water (half-box directions)'))
assert.match(batch('chicken-curry',.5)[1],/^1¼–1½ lb boneless, skinless chicken thighs/)
assert.match(batch('chicken-curry',2)[0],/^2 boxes S&B Golden Curry \(7.8 oz/)
assert.match(batch('chicken-curry',1.75)[1],/^4⅜–5¼ lb/)
assert.equal(batch('chicken-curry',1.75)[2],'3½ lb carrots, chopped')
assert.equal(batch('chicken-curry',1.75)[3],'1¾ lb potatoes, chopped')
assert.equal(batch('panya-fish',1.5)[6],'1 tbsp sugar')
assert.match(batch('panya-fish',.5)[0],/^1 swai fillet /)
assert.ok(batch('beef-stew',.5).includes('¾ cup tomato paste'))
assert.match(batch('rack-of-lamb',2)[0],/^2 racks of lamb/)
assert.match(batch('louie-spaghetti',1.5)[3],/^4½–6 zucchini/)
assert.equal(batch('louie-spaghetti',1.5)[4],'Spaghetti sauce')
assert.ok(batch("sukiyaki",2).includes("2 servings cooked udon"))
console.log('Verified',names.size,'dishes, image paths and recipe scaling.')
