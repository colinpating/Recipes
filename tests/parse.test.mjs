import assert from 'node:assert/strict'
import {parseRecipe} from '../parse.js'

assert.deepEqual(parseRecipe(''), {title:'', ingredients:[], steps:[], minutes:null, servings:null, source:''})
assert.deepEqual(parseRecipe(`# Pickled radishes
Serves: 4
Prep time: 15 min
Cook time: 5 minutes
Total: 1 hr 20 mins

**Ingredients:**
• 5 radishes
- 1/2 cup vinegar
1½ tsp sugar
METHOD
1. Slice the radishes.
2. Mix the brine.
3. Cover and chill.
Source: https://example.org/radishes`.replaceAll('\n', '\r\n')), {
  title:'Pickled radishes', servings:4, minutes:80, source:'https://example.org/radishes',
  ingredients:['5 radishes','1/2 cup vinegar','1½ tsp sugar'],
  steps:['Slice the radishes.','Mix the brine.','Cover and chill.']
})
assert.deepEqual(parseRecipe('Lemon tea\nPrep: 2m\nCook: 1 hour\nMakes 2 servings\n1.5 cups water\n½ lemon\n• honey\n1) Boil.\n2) Squeeze in lemon.'), {
  title:'Lemon tea', ingredients:['1.5 cups water','½ lemon','honey'], steps:['Boil.', 'Squeeze in lemon.'], minutes:62, servings:2, source:''
})
assert.deepEqual(parseRecipe('Ingredients: 2 pears\n1. 2 apples\n2. 3 peaches\nSteps: Step 1: Chop fruit.\nStep 2\nToss.'), {
  title:'',ingredients:['2 pears','2 apples','3 peaches'],steps:['Chop fruit.','Toss.'], minutes:null, servings:null, source:''
})
const soup = parseRecipe('5-Minute Soup\n☐ 1 tsp miso\n☐ Water\n\nStir together.\nHeat.')
assert.equal(soup.title, '5-Minute Soup')
assert.deepEqual(soup.ingredients, ['1 tsp miso','Water'])
assert.deepEqual(soup.steps, ['Stir together.', 'Heat.'])
assert.deepEqual(parseRecipe('https://example.org/stew').source, 'https://example.org/stew')
assert.equal(parseRecipe('javascript:alert(1)').source, '')
assert.deepEqual(parseRecipe('Spiced milk\nIngredients\n- 1 cup milk\n- Cinnamon\nDirections\n• Stir.\n• Serve.').steps, ['Stir.','Serve.'])
console.log('Paste parser checks passed')
assert.deepEqual(parseRecipe("Steps\nCook 15 minutes.\nServe.").steps,["Cook 15 minutes.","Serve."])
assert.deepEqual(parseRecipe('Sauce\nIngredients\n1. 2 tbsp soy sauce\n2. 1 tsp sugar').ingredients,['2 tbsp soy sauce','1 tsp sugar'])
