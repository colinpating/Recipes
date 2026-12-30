import assert from "node:assert/strict"
import { scaleLine } from "../scale.js"

const cases = [
  ["2 swai (or cod/tilapia) fillets", 2, "4 swai (or cod/tilapia) fillets"],
  ["1 block silken tofu (optional)", .5, "½ block silken tofu (optional)"],
  ["1–2 tbsp ginger, thinly sliced", .5, "½–1 tbsp ginger, thinly sliced"],
  ["2-3 green onions", 1.5, "3–4½ green onions"],
  ["small handful cilantro", 3, "small handful cilantro"],
  ["4 tbsp soy sauce", .75, "3 tbsp soy sauce"],
  ["2/3 tbsp sugar", 1.5, "1 tbsp sugar"],
  ["2 tbsp neutral oil", .25, "½ tbsp neutral oil"],
  ["1 1/2 cups flour", .5, "¾ cups flour"],
  ["1½ cups flour", 3, "4½ cups flour"],
  ["½ tsp salt", 1.5, "¾ tsp salt"],
  ["1 ½ tbsp oil", 3, "4½ tbsp oil"],
  ["  • 3 ⁄ 4 cup", 2, "  • 1½ cup"],
  ["1-1/2 tsp", .5, "¾ tsp"],
  ["1 1/2 - 2 1/2 tsp", 2, "3–5 tsp"],
  ["1/4–1/2 tsp", .5, "⅛–¼ tsp"],
  ["½ to 1½ tsp", 2, "1 to 3 tsp"],
  ["1/4 tsp", 1/3, "1/12 tsp"],
  ["1 cup", 1/3, "⅓ cup"],
  ["2 x 14 oz cans", 2, "4 x 14 oz cans"],
  ["1 (14 oz) can of tomatoes", 3, "3 (14 oz) can of tomatoes"],
  ["14-ounce can tomatoes", 2, "14-ounce can tomatoes"],
  ["14 oz can diced tomatoes", 2, "14 oz can diced tomatoes"],
  ["14 oz diced tomatoes", 2, "28 oz diced tomatoes"],
  ["2% milk", 2, "2% milk"],
  ["1/0 tsp", 2, "1/0 tsp"],
  [".5lb flour", 3, "1½lb flour"],
  ["0.1 cup", 3, "3/10 cup"],
  ["1/2 cup", 1, "1/2 cup"],
  ["2 eggs", -1, "2 eggs"],
  ["1 egg", NaN, "1 egg"],
  ["", 2, ""],
]
for (const [line, factor, expected] of cases) assert.equal(scaleLine(line, factor), expected, line)
console.log(cases.length, "scaling checks passed")
