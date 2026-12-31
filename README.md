# Table for Two

[Open the cookbook](https://colinpating.github.io/vibe-projects-hub/recipes/) · [Projects](https://colinpating.github.io/vibe-projects-hub/)

A family recipe book for two cooks. Search for a dish or an ingredient, filter Classics and Mix Ups, or use the dice to pick dinner. The short list of meal ideas includes dishes we haven't written down yet.

## Cooking

- Open a recipe and select a multiplier or type a percentage. Quantities come from the original lines every time. Times and temperatures stay unchanged. A half box of Golden Curry uses the package's specific water quantity.
- Tick off ingredients already on hand. Add the rest to groceries, adjusting the selection as needed. Adding the dish again replaces that dish's previous list. The Share action can send the shopping list as text.
- Start cooking opens one step at a time with the scaled ingredients underneath. The page requests a screen wake lock on supported devices.

## On a phone

On iPhone, open the cookbook in Safari. Tap **Share** → **Add to Home Screen**, turn on **Open as Web App** if shown and tap **Add**. On Android, choose **Install app** or **Add to Home screen** from the Chrome menu.

Open the red pot icon once while online. **Ready offline** at the foot of the page means the cookbook has finished installing for offline use. The published recipes, photos, quantities and cooking steps work without a connection. Links to outside sources still need internet access.

## Saving and sharing

The published cookbook comes from [book.json](book.json). Edits, new recipes, photos, favorites and the grocery list stay in local storage. They never sync automatically between phones or publish to GitHub. Keep backups in case local storage gets cleared.

Safari and the iPhone Home Screen app use separate storage. To bring your changes along, choose **Backup & restore** → **Download** at the bottom of the original cookbook. Open the new app and choose **Backup & restore** → **Restore**. Select the downloaded JSON file and review any matching recipes before confirming.

For a new or changed recipe, choose **Share recipe** and **Share link**. Anyone with the link can read the recipe text, notes, source and scale. In the Home Screen app, choose **Add recipe** → **Paste recipe text or link**, paste the link, then **Review recipe** → **Save recipe**. Each person has an independent copy. Personal photos travel only in backups. For very long recipes, share as text. A link to a published recipe uses its short ID plus the current scale.

## Publishing

This repository is the source. The public site lives in the [projects hub](https://github.com/colinpating/vibe-projects-hub/tree/main/recipes) as a buildless release. The release contains index.html, cookbook.css, the four JavaScript modules, book.json, assets, manifest.webmanifest and sw.js. Keep relative URLs for GitHub Pages. Edit the source first, run the tests, then mirror the release files in the hub and verify the Pages deployment.

The service worker handles only public cookbook files. It refreshes cached files as they are requested online. When changing the files needed for offline use, update the list and bump the cache version in sw.js so existing installations also preload the new files. Keep the published recipe image names in book.json.

To add a recipe, update book.json. When moving a dinner idea into recipes, remove the idea from its old list and use its lowercase hyphen-separated name as the new ID to preserve saved hearts. Use a stable unique ID and one string per ingredient and per step. Use a line starting with `# ` for an ingredient section heading. It appears in cooking mode and stays out of the grocery items. Use `extraSource` and `extraCredit` for a second recipe link. Keep missing steps as an empty array. Never publish private correspondence, screenshots, local backups or session information.

With Node 22.13+ run `npm test`. There are no build dependencies. Serve the folder over HTTP for preview, such as `python3 -m http.server 8000 --bind 127.0.0.1`.

## Sources

- [Sam Choy’s stew](https://www.food.com/recipe/the-best-beef-stew-sam-choy-378913) adapted from the recipe posted on Food.com. The time estimate includes the simmer.
- The Steak entry keeps its original ID. It pairs [rolled ribeye caps](https://www.kansascitysteaks.com/all-about-steaks/cook-and-grill-steaks-and-roasts/how-to-cook-ribeye-cap-steak) with [skillet rice](https://inquiringchef.com/skillet-crispy-rice/). The 40-minute oven estimate is based on our 1½-inch rolls going in straight from the fridge. For reference, see the [275°F chart](https://www.kansascitysteaks.com/all-about-steaks/cook-and-grill-steaks-and-roasts/the-reverse-searing-technique-for-steaks) and [1½-inch timing guide](https://recipes.svsolstice.com/doku.php?id=reverse_sear). The family preference is below the [USDA minimum for rolled beef](https://ask.fsis.usda.gov/article/What-is-a-safe-internal-temperature-for-cooking-mechanically-tenderized-beef-veal-or-lamb-steaks-chops-and-roasts).
- [S&B Golden Curry 7.8 oz package](https://directionsforme.org/product/122375), adapted for our usual chicken and vegetables.
- Shoyu Chicken uses our equal-parts sauce, with starting amounts from [Foodland Hawaiʻi](https://foodland.com/recipe/easy-kine-shoyu-chicken/), [bone-in thigh timing](https://preppykitchen.com/instant-pot-chicken-thighs/) and [Instant Pot liquid minimums](https://instantpot.com/pages/frequently-asked-questions). The optional `timingStep` gives the one-based step number to show in place of a single total time.
- [Sukiyaki](https://www.justonecookbook.com/sukiyaki/) adapted from Just One Cookbook. Photograph by [ajari](https://commons.wikimedia.org/wiki/File:Sukiyaki_01.jpg) under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- Yellow Curry is a family recipe with boneless, skinless thighs. Photograph by [yoppy](https://commons.wikimedia.org/wiki/File:Thaiyellowcurry.jpg) under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- Mediterranean Bowls combine [Adana Meatballs](https://cooking.nytimes.com/recipes/1026328-adana-meatballs) adapted from Sue Li for NYT Cooking with [tzatziki](https://www.chelseasmessyapron.com/tzatziki-sauce/) from Chelsea’s Messy Apron. Illustrative köfte photograph by [E4024](https://commons.wikimedia.org/wiki/File:Izgara_k%C3%B6fte.jpg) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Temperature guidance](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures).
- [Image, icon and font credits](assets/licenses.txt). The photos are illustrative. The lamb photograph is by [Dennis Wong](https://commons.wikimedia.org/wiki/File:Pine_nut_%26_Rosemary_crusted_rack_of_lamb_(3542533355).jpg) under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The other four initial dish images and both skyline illustrations were generated for the cookbook.
