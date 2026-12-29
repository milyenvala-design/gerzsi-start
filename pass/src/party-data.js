/* ===== Guests are coming: data =====
   Amounts are per adult serving, as it lands on the plate (edible, trimmed, cooked for meat).
   w = ounces, v = fluid ounces, c = pieces. The list divides each amount by the yield of the
   ingredient, so the result is what to buy.
   Yields: "hi" is careful trimming and gentle cooking, "lo" is generous trimming and well done.
   Sources: USDA Agriculture Handbook 102 (Food Yields), USDA Table of Cooking Yields for Meat
   and Poultry (2014), US Foods Produce Yields guide. Portion sizes are caterers' rules of thumb. */
/* key | name on the list | aisle | type | yield hi | yield lo | pack size:pack name | oz per piece */
const ING_RAW=`
chick_whole|Whole chicken|M|w|.48|.41
turkey_whole|Whole turkey|M|w|.53|.45
turkey_breast|Turkey breast, bone-in|M|w|.64|.55
prime_rib|Prime rib roast, bone-in|M|w|.60|.50
chuck|Beef chuck roast|M|w|.64|.58
gbeef|Ground beef|M|w|.73|.62
ham|Ham, bone-in, fully cooked|M|w|.72|.60
pork_loin|Pork loin roast, boneless|M|w|.82|.72
pork_tender|Pork tenderloin|M|w|.80|.70
ribs|Pork ribs|M|w|.50|.40
pork_shoulder|Pork shoulder, bone-in|M|w|.55|.45
brisket|Beef brisket|M|w|.55|.45
salmon|Salmon fillet, skin on|M|w|.82|.72
thighs|Chicken thighs, bone-in|M|w|.60|.52
steak|Steaks, boneless|M|w|.80|.72
chick_breast|Chicken breast, boneless|M|w|.75|.68
chops|Pork chops, bone-in|M|w|.65|.55
chick_parts|Chicken pieces, bone-in|M|w|.58|.50
cube_steak|Cube steak|M|w|.78|.70
bacon|Bacon|M|w|.32|.25
shrimp|Shrimp, peeled, raw|M|w|.85|.75
sausage|Smoked sausage|M|w|.90|.82
ital_sausage|Italian sausage|M|w|.78|.68
bfast_sausage|Breakfast sausage|M|w|.72|.62
wings|Chicken wings|M|w|.48|.40
shaved_steak|Shaved steak|M|w|.75|.68
peameal|Peameal bacon|M|w|.85|.78
gpork|Ground pork|M|w|.72|.62
deli_ham|Sliced deli ham|M|w|1|1
pepperoni|Pepperoni|M|w|1|1
hotdogs|Hot dogs|M|c|1|1
cocktail_franks|Cocktail sausages|M|c|1|1
onion|Yellow onions|P|w|.90|.63||8
potato|Potatoes|P|w|.81|.63||8
potato_c|Baking potatoes, large|P|c|1|1
carrot|Carrots|P|w|.82|.68||2.5
celery|Celery|P|w|.83|.60
garlic|Garlic, heads|P|c|1|.8
bell_pepper|Bell peppers|P|w|.82|.59||6
pepper_c|Bell peppers, large, for stuffing|P|c|1|1
tomato|Tomatoes|P|w|.95|.90||5
cabbage|Cabbage|P|w|.87|.64
lettuce|Romaine or leaf lettuce|P|w|.75|.67
broccoli|Broccoli|P|w|.81|.61
green_beans|Green beans|P|w|.88|.80
sweet_potato|Sweet potatoes|P|w|.80|.70||8
zucchini|Zucchini|P|w|.95|.78||7
collards|Collard greens|P|w|.74|.57
cucumber|Cucumbers|P|w|.95|.84||10
jalapeno|Jalapeños|P|c|1|1
corn|Corn, ears|P|c|1|1
apples|Baking apples|P|w|.85|.76||6.5
banana|Ripe bananas|P|w|.65|.60||6
lemon|Lemons|P|c|1|.8
lime|Limes|P|c|1|.75
orange|Oranges|P|c|1|.8
mint|Fresh mint, bunches|P|c|1|.8
strawberries|Strawberries|P|w|.92|.87
watermelon|Watermelon|P|w|.52|.46
pineapple_f|Pineapple, fresh|P|w|.52|.48
mango|Mangoes|P|w|.69|.62||12
egg|Eggs|D|c|1|1
butter|Butter|D|w|1|1
milk|Milk|D|v|1|1
buttermilk|Buttermilk|D|v|1|1
cream|Heavy cream|D|v|1|1
sour_cream|Sour cream|D|w|1|1
cheddar|Cheddar, shredded|D|w|1|1
mozz|Mozzarella, shredded|D|w|1|1
parm|Parmesan, grated|D|w|1|1
ricotta|Ricotta|D|w|1|1
cream_cheese|Cream cheese|D|w|1|1
cheese_slices|Cheese slices|D|c|1|1
cheese_curds|Cheese curds|D|w|1|1
velveeta|Melting cheese loaf|D|w|1|1
yogurt|Plain yogurt|D|w|1|1
eggnog|Eggnog|D|v|1|1|32:carton (1 quart)
ice_cream|Vanilla ice cream|F|v|1|1|48:tub (1.5 quart)
sherbet|Sherbet|F|v|1|1|48:tub (1.5 quart)
peas_frozen|Frozen peas|F|w|1|1
okra_frozen|Frozen cut okra|F|w|1|1
spinach_frozen|Frozen chopped spinach|F|w|1|1
frozen_fries|Frozen fries|F|w|1|1
frozen_mozz|Frozen mozzarella sticks|F|w|1|1
frozen_pizza|Frozen pizzas|F|c|1|1
burger_buns|Burger buns|B|c|1|1
hotdog_buns|Hot dog buns|B|c|1|1
slider_rolls|Slider rolls|B|c|1|1
rolls|Dinner rolls|B|c|1|1
hoagie|Hoagie rolls|B|c|1|1
pita|Pita breads|B|c|1|1
bread|Sandwich bread, slices|B|c|1|1
baguette|Baguettes|B|c|1|1
bread_cubes|Dry bread cubes for stuffing|B|w|1|1
tortillas|Corn tortillas|B|c|1|1
taco_shells|Taco shells|B|c|1|1
pie_crust|Pie crusts|B|c|1|1
tart_shells|Tart shells|B|c|1|1
crescent|Crescent roll dough, cans|B|c|1|1
pizza_dough|Pizza dough|B|w|1|1
pasta|Dry pasta|G|w|1|1
lasagna_noodles|Lasagna noodles|G|w|1|1
egg_noodles|Egg noodles|G|w|1|1
rice|Rice|G|w|1|1
grits|Grits|G|w|1|1
split_peas|Dried split peas|G|w|1|1
flour|All-purpose flour|G|w|1|1
cornmeal|Cornmeal|G|w|1|1
sugar|Sugar|G|w|1|1
brown_sugar|Brown sugar|G|w|1|1
powdered_sugar|Powdered sugar|G|w|1|1
cocoa|Cocoa powder|G|w|1|1
choc_chips|Chocolate chips|G|w|1|1
breadcrumbs|Breadcrumbs|G|w|1|1
graham|Graham cracker crumbs|G|w|1|1
coconut|Shredded coconut|G|w|1|1
raisins|Raisins|G|w|1|1
pecans|Pecans|G|w|1|1
marshmallows|Mini marshmallows|G|w|1|1
fried_onions|Crispy fried onions|G|w|1|1
chips|Tortilla chips|G|w|1|1
stock|Chicken or beef stock|G|v|1|1|32:carton (32 fl oz)
marinara|Marinara or pizza sauce|G|v|1|1|24:jar (24 oz)
canned_tom|Canned tomatoes|G|w|1|1|28:can (28 oz)
tomato_paste|Tomato paste|G|w|1|1|6:can (6 oz)
kidney_beans|Kidney beans, 15 oz cans|G|c|1|1
black_beans|Black beans, 15 oz cans|G|c|1|1
baked_beans_can|Baked beans, 28 oz cans|G|c|1|1
cream_soup|Cream of mushroom soup, cans|G|c|1|1
creamed_corn|Creamed corn, cans|G|c|1|1
rotel|Diced tomatoes with chiles, 10 oz cans|G|c|1|1
artichokes|Artichoke hearts, 14 oz cans|G|c|1|1
tuna|Tuna, 5 oz cans|G|c|1|1
clams|Chopped clams, 6.5 oz cans|G|c|1|1
pumpkin_can|Pumpkin puree, 15 oz cans|G|c|1|1
evap_milk|Evaporated milk, 12 oz cans|G|c|1|1
cond_milk|Sweetened condensed milk, cans|G|c|1|1
enchilada_sauce|Enchilada sauce|G|v|1|1
bbq|BBQ sauce|G|v|1|1|18:bottle (18 oz)
ketchup|Ketchup|G|v|1|1
mustard|Mustard|G|v|1|1
mayo|Mayonnaise|G|v|1|1
salsa|Salsa|G|v|1|1|16:jar (16 oz)
dressing|Salad dressing or dip|G|v|1|1
hot_sauce|Hot sauce|G|v|1|1
soy|Soy sauce|G|v|1|1
maple|Maple syrup|G|v|1|1
fry_oil|Frying oil|G|v|1|1|48:bottle (48 fl oz)
hibiscus|Dried hibiscus flowers|G|w|1|1
tea_bags|Black tea bags|G|c|1|1
cinnamon|Cinnamon sticks|G|c|1|1
coffee|Ground coffee|G|w|1|1
hot_cocoa|Hot cocoa mix|G|w|1|1
elderflower|Elderflower syrup|G|v|1|1
grenadine|Grenadine|G|v|1|1
mango_pulp|Mango pulp, 30 oz cans|G|c|1|1
tequila|Tequila|K|v|1|1|25.4:bottle (750 ml)
triple_sec|Orange liqueur|K|v|1|1|25.4:bottle (750 ml)
bourbon|Bourbon|K|v|1|1|25.4:bottle (750 ml)
whisky|Whisky|K|v|1|1|25.4:bottle (750 ml)
irish|Irish whiskey|K|v|1|1|25.4:bottle (750 ml)
vodka|Vodka|K|v|1|1|25.4:bottle (750 ml)
white_rum|White rum|K|v|1|1|25.4:bottle (750 ml)
dark_rum|Dark rum|K|v|1|1|25.4:bottle (750 ml)
gin|Gin|K|v|1|1|25.4:bottle (750 ml)
brandy|Brandy|K|v|1|1|25.4:bottle (750 ml)
cachaca|Cachaça|K|v|1|1|25.4:bottle (750 ml)
campari|Campari|K|v|1|1|25.4:bottle (750 ml)
aperol|Aperol|K|v|1|1|25.4:bottle (750 ml)
vermouth|Sweet vermouth|K|v|1|1|25.4:bottle (750 ml)
coffee_liq|Coffee liqueur|K|v|1|1|25.4:bottle (750 ml)
cassis|Crème de cassis|K|v|1|1|25.4:bottle (750 ml)
cherry_liq|Cherry liqueur|K|v|1|1|25.4:bottle (750 ml)
pimms|Pimm's No. 1|K|v|1|1|25.4:bottle (750 ml)
bitters|Aromatic bitters, small bottles|K|c|1|1
sparkling|Sparkling wine|K|v|1|1|25.4:bottle (750 ml)
prosecco|Prosecco|K|v|1|1|25.4:bottle (750 ml)
red_wine|Red wine|K|v|1|1|25.4:bottle (750 ml)
white_wine|Dry white wine|K|v|1|1|25.4:bottle (750 ml)
beer|Beer, bottles or cans|K|c|1|1
club_soda|Club soda|K|v|1|1|33.8:bottle (1 liter)
tonic|Tonic water|K|v|1|1|33.8:bottle (1 liter)
ginger_beer|Ginger beer|K|v|1|1|12:can (12 fl oz)
ginger_ale|Ginger ale|K|v|1|1|67.6:bottle (2 liter)
lemon_lime|Lemon-lime soda|K|v|1|1|67.6:bottle (2 liter)
grapefruit_soda|Grapefruit soda|K|v|1|1|12:can (12 fl oz)
oj|Orange juice|K|v|1|1|52:bottle (52 fl oz)
tomato_juice|Tomato juice|K|v|1|1|46:bottle (46 fl oz)
clamato|Clamato|K|v|1|1|32:bottle (32 fl oz)
cranberry|Cranberry juice|K|v|1|1|64:bottle (64 fl oz)
pineapple|Pineapple juice|K|v|1|1|46:can (46 fl oz)
apple_juice|Apple juice|K|v|1|1|64:bottle (64 fl oz)
apple_cider|Apple cider|K|v|1|1|128:jug (1 gallon)
peach_nectar|Peach nectar|K|v|1|1|33.8:carton (1 liter)
coconut_cream|Cream of coconut, 15 oz cans|K|c|1|1
ice|Ice|K|w|1|1
`;
const AISLE={P:'Produce',M:'Meat and fish',D:'Dairy and eggs',B:'Bakery',F:'Frozen',G:'Pantry',K:'Drinks and ice'};
const ING={};ING_RAW.trim().split('\n').forEach(l=>{const a=l.split('|');ING[a[0]]={k:a[0],n:a[1],a:a[2],t:a[3],yhi:+a[4],ylo:+a[5],pack:a[6]?[+a[6].split(':')[0],a[6].split(':')[1]]:null,each:+a[7]||0}});

/* dish = ingredient amount, ... (per adult) */
const REC_RAW=`
Whole roast chicken=chick_whole 6,lemon .1,garlic .1,butter .5
Roast turkey, 12 to 14 lb=turkey_whole 7,butter .5,onion 1,celery .5
Turkey breast, bone-in=turkey_breast 6,butter .5
Prime rib, 3 ribs=prime_rib 8,garlic .1
Pot roast=chuck 5,potato 4,carrot 2.5,onion 1.5,stock 4
Meatloaf=gbeef 4.5,egg .25,breadcrumbs .5,onion 1,ketchup 1,milk 1
Baked ham, fully cooked=ham 6,brown_sugar 1,mustard .25
Pork loin roast=pork_loin 6,garlic .1
Pork tenderloin=pork_tender 5.5
Oven BBQ ribs=ribs 6,bbq 2
Pulled pork, oven=pork_shoulder 5,bbq 2,burger_buns 1.5
Beef brisket, oven=brisket 6,onion 1.5,stock 3
Lasagna=gbeef 2.5,lasagna_noodles 1.5,marinara 5,ricotta 2.5,mozz 2,parm .5,egg .1
Baked ziti=pasta 2.5,marinara 5,mozz 2,ricotta 1.5,ital_sausage 2
Chicken pot pie=chick_breast 3,pie_crust .25,carrot 1,celery .75,onion 1,peas_frozen 1,butter .75,flour .5,stock 3,milk 1.5
Shepherd's pie=gbeef 4,potato 5,carrot 1,onion 1,peas_frozen 1,butter .5,milk 1,stock 2
Tuna noodle casserole=tuna .5,egg_noodles 2,cream_soup .25,peas_frozen 1,cheddar 1,milk 2
Enchiladas=chick_breast 3,tortillas 2.5,enchilada_sauce 3.5,cheddar 2,onion .75
Chicken parmesan=chick_breast 6,breadcrumbs 1,egg .25,marinara 3,mozz 1.5,parm .5,pasta 2
Stuffed peppers=pepper_c 1,gbeef 3,rice .75,canned_tom 3,cheddar 1,onion .75
Baked salmon=salmon 6,lemon .25,butter .25
Chicken thighs, bone-in=thighs 6
Steaks, pan-seared=steak 8,butter .5
Burgers on the grill=gbeef 5,burger_buns 1.25,cheese_slices 1.25,tomato 1,lettuce .5,onion .5
Hot dogs on the grill=hotdogs 1.75,hotdog_buns 1.75
Grilled chicken breasts=chick_breast 6
Pork chops, pan-seared=chops 6
Chicken breasts, pan-seared=chick_breast 6,butter .25
Fried chicken=chick_parts 7,flour 1.5,buttermilk 3,fry_oil 4
Chicken fried steak=cube_steak 5,flour 1.25,egg .5,milk 4,fry_oil 2
Beef stew=chuck 5,potato 4,carrot 2.5,onion 1.5,celery 1,stock 6,tomato_paste .25
Chili=gbeef 3.5,kidney_beans .5,canned_tom 4,onion 1.5,bell_pepper 1,garlic .1
Sloppy joes=gbeef 3.5,burger_buns 1.25,onion 1,bell_pepper .75,ketchup 1.5
Ground beef tacos=gbeef 3,taco_shells 3,cheddar 1,lettuce 1,tomato 1.5,salsa 1.5,sour_cream .75
Spaghetti and meatballs=pasta 3.5,gbeef 3.5,breadcrumbs .5,egg .2,marinara 5,parm .5
Chicken Alfredo=pasta 3.5,chick_breast 3.5,cream 3,butter .75,parm 1.25,garlic .1
Jambalaya=sausage 2,chick_breast 2,shrimp 2,rice 2,onion 1.5,bell_pepper 1,celery 1,canned_tom 2.5,stock 5
Gumbo=sausage 2,chick_breast 2.5,shrimp 1.5,onion 1.5,bell_pepper 1,celery 1,okra_frozen 1.5,flour .75,fry_oil 1,stock 8,rice 1.5
Shrimp and grits=shrimp 4,grits 1.5,cheddar 1,bacon .5,butter .5,milk 2
Clam chowder=clams .75,bacon .5,potato 4,onion 1.25,celery .75,cream 3,flour .25,butter .25
Chicken noodle soup=chick_breast 2.5,egg_noodles 1.25,carrot 1.5,celery 1,onion 1.25,stock 10
Tomato soup and grilled cheese=canned_tom 7,onion 1,stock 3,cream 1,bread 2,cheese_slices 2,butter .5
Philly cheesesteaks=shaved_steak 4.5,hoagie 1,cheese_slices 2,onion 2,bell_pepper 1
Stir-fry=chick_breast 3.5,broccoli 2,bell_pepper 1.5,carrot 1,soy .75,rice 2,garlic .1
Roast potatoes=potato 6
Mashed potatoes=potato 6,butter .75,milk 1.5
Baked potatoes=potato_c 1,butter .5,sour_cream 1
Scalloped potatoes=potato 5,cream 2.5,cheddar 1,butter .25,onion .5
Sweet potato casserole=sweet_potato 5,butter .5,brown_sugar .75,marshmallows 1,pecans .5
Green bean casserole=green_beans 3.5,cream_soup .2,fried_onions .75,milk .75
Baked mac and cheese=pasta 2,cheddar 2.5,milk 3,butter .5,flour .25,breadcrumbs .25
Stovetop mac and cheese=pasta 2,cheddar 2,milk 2,butter .5
Stuffing=bread_cubes 2,onion 1,celery 1,butter 1,stock 3,egg .12
Cornbread=cornmeal 1,flour .75,milk 1.5,egg .15,butter .5,sugar .25
Buttermilk biscuits=flour 2,butter 1,buttermilk 1.5
Dinner rolls, warmed=rolls 1.5
Garlic bread=baguette .2,butter .75,garlic .15
Roasted vegetables=carrot 1.5,broccoli 1.5,bell_pepper 1.5,onion 1,zucchini 1.5
Green beans=green_beans 3.5,butter .25
Steamed broccoli=broccoli 3.5
Corn on the cob=corn 1.25,butter .5
Baked beans=baked_beans_can .2,bacon .5,onion .5,brown_sugar .25
Collard greens=collards 5,bacon .75,onion .75,stock 3
Rice=rice 1.75
Pasta=pasta 2.5
Pan gravy=stock 3,flour .25,butter .25
Coleslaw=cabbage 3,carrot .5,mayo .75
Potato salad=potato 5,egg .5,mayo 1,celery .5,onion .25,mustard .1
Green salad=lettuce 2.5,tomato 1.5,cucumber 1.5,dressing 1
Buffalo wings, oven=wings 5.5,hot_sauce 1,butter .5,celery 1,dressing 1
Nachos=chips 2.5,gbeef 2,cheddar 2,black_beans .15,salsa 1.5,sour_cream .75,jalapeno .25
Frozen pizza=frozen_pizza .4
Homemade pizza=pizza_dough 5,marinara 2,mozz 3,pepperoni 1
Queso dip=velveeta 2.5,rotel .12,chips 2
Spinach artichoke dip=spinach_frozen 1.25,artichokes .12,cream_cheese 1,sour_cream .75,parm .5,mozz .75,chips 2
Pigs in a blanket=cocktail_franks 5,crescent .2
Jalapeño poppers=jalapeno 2,cream_cheese 1.25,cheddar .75,bacon .5
Baked sliders=slider_rolls 2.5,deli_ham 1.5,cheese_slices 1.25,butter .5
Air fryer fries=frozen_fries 4.5
Air fryer mozzarella sticks=frozen_mozz 3.5,marinara 1.5
Pancakes=flour 2,milk 3,egg .5,butter .5,maple 1.5,sugar .15
Bacon in the oven=bacon 1.25
Scrambled eggs=egg 2.5,butter .25,milk .5
French toast=bread 2.5,egg 1,milk 2,butter .5,maple 1.5
Breakfast casserole=egg 1.5,bfast_sausage 2,bread 1.5,cheddar 1.25,milk 2
Apple pie=apples 4.5,pie_crust .25,sugar .75,butter .25,flour .1
Pumpkin pie=pumpkin_can .125,evap_milk .125,egg .25,sugar .75,pie_crust .125
Chocolate chip cookies=flour 1.1,butter .75,sugar .5,brown_sugar .6,egg .12,choc_chips 1.5
Brownies=butter .6,sugar 1.2,egg .25,flour .4,cocoa .25,choc_chips .5
Banana bread=banana 1.2,flour .8,sugar .5,butter .4,egg .2
Poutine=frozen_fries 5,cheese_curds 2.5,stock 3,flour .25,butter .25
Tourtière=gpork 3.5,gbeef 1,potato 1.5,onion 1,pie_crust .25
Pâté chinois=gbeef 4,creamed_corn .15,potato 5,onion 1,butter .5,milk 1
Peameal bacon roast=peameal 5.5,maple .5
Peameal bacon slices=peameal 3.5
Split pea soup=split_peas 2,ham 2,carrot 1,celery .75,onion 1.25,stock 8
Maple-glazed salmon=salmon 6,maple .75,soy .25
Cedar-plank salmon=salmon 6,lemon .25
Montreal-style steak=steak 8
Donair meat loaf=gbeef 5,pita 1,tomato 1.5,onion .75,cond_milk .1
Bannock=flour 2.25,butter .5,milk 2
Butter tarts=tart_shells 2,butter .5,brown_sugar 1.25,egg .2,maple .75,raisins .5
Nanaimo bars=graham 1,coconut .4,butter 1.25,cocoa .2,powdered_sugar 1.5,choc_chips 1
Beaver tail pastries=flour 2,milk 1.25,egg .12,sugar .75,butter .25,fry_oil 3
`;
const REC={};REC_RAW.trim().split('\n').forEach(l=>{const i=l.indexOf('=');REC[l.slice(0,i)]=l.slice(i+1).split(',').map(x=>{const j=x.lastIndexOf(' ');return[x.slice(0,j),+x.slice(j+1)]})});

/* meatless dishes, and what can be done the day before */
const MEATLESS=new Set('Roast potatoes|Mashed potatoes|Baked potatoes|Scalloped potatoes|Sweet potato casserole|Green bean casserole|Baked mac and cheese|Stovetop mac and cheese|Cornbread|Buttermilk biscuits|Dinner rolls, warmed|Garlic bread|Roasted vegetables|Green beans|Steamed broccoli|Corn on the cob|Rice|Pasta|Coleslaw|Potato salad|Green salad|Queso dip|Spinach artichoke dip|Air fryer fries|Air fryer mozzarella sticks|Pancakes|Scrambled eggs|French toast|Apple pie|Pumpkin pie|Chocolate chip cookies|Brownies|Banana bread|Bannock|Butter tarts|Nanaimo bars|Beaver tail pastries'.split('|'));
const MEATLESS_MAIN=['Baked mac and cheese','Roasted vegetables','Pasta'];
const AHEAD={};
'Chili|Beef stew|Pot roast|Pulled pork, oven|Beef brisket, oven|Gumbo|Split pea soup|Chicken noodle soup|Clam chowder|Baked beans|Collard greens|Tourtière|Meatloaf'.split('|').forEach(n=>AHEAD[n]='Cook it the day before and reheat it gently. Stews and braises taste better on day two.');
'Coleslaw|Potato salad|Apple pie|Pumpkin pie|Chocolate chip cookies|Brownies|Banana bread|Butter tarts|Nanaimo bars|Cornbread'.split('|').forEach(n=>AHEAD[n]='Make it the day before and keep it covered. One job less on the day.');
'Lasagna|Baked ziti|Enchiladas|Shepherd\'s pie|Pâté chinois|Tuna noodle casserole|Chicken pot pie|Baked mac and cheese|Scalloped potatoes|Sweet potato casserole|Green bean casserole|Stuffing|Breakfast casserole|Spinach artichoke dip|Jalapeño poppers|Baked sliders|Stuffed peppers|Pigs in a blanket'.split('|').forEach(n=>AHEAD[n]='Put it together the day before, cover it and keep it in the fridge. Bake it on the day, and allow 10 to 15 minutes more because it starts cold.');
'Roast turkey, 12 to 14 lb|Turkey breast, bone-in|Whole roast chicken|Pork loin roast|Pork chops, pan-seared|Fried chicken'.split('|').forEach(n=>AHEAD[n]='Salt or brine it the day before. Leave it uncovered in the fridge overnight for crisp skin.');
'Mashed potatoes|Roast potatoes|Roasted vegetables|Green salad|Stir-fry|Jambalaya'.split('|').forEach(n=>AHEAD[n]='Peel and cut the day before. Keep cut potatoes under cold water in the fridge, and other vegetables in covered containers.');
const BIGMEAT=/turkey|prime rib|brisket|ham|pork shoulder|pulled pork|ribs/i;

/* Drinks. name | group | a (alcohol) or n | where it is loved | glass | i (needs ice) or - | per serving | gear | how */
const DRINK_RAW=`
Party rum punch|punch|a|US|punch cup|i|dark_rum 1.5,pineapple 2,oj 2,lime .5,grenadine .5,ginger_ale 2|bowl|Stir everything but the ginger ale in the bowl and chill. Add the ginger ale and a big block of ice when the guests arrive.
Red sangria|punch|a|ES|wine glass|i|red_wine 4,brandy .5,oj 1,orange .15,apples 1,sugar .25,club_soda 1.5|pitcher|Mix the wine, brandy, juice, sugar and cut fruit the day before. Top with club soda just before serving.
Tinto de verano|punch|a|ES|tall glass|i|red_wine 3.5,lemon_lime 3.5,lemon .1|pitcher|Equal parts red wine and lemon soda over ice, with a slice of lemon.
Strawberry punch (Erdbeerbowle)|punch|a|DE|punch cup|-|strawberries 2.5,white_wine 3,sparkling 2.5,sugar .25|bowl|Sugar the cut strawberries and soak them in a little of the wine for 2 hours in the fridge. Add the rest of the cold wine and the sparkling wine at the last minute.
Mulled wine (Glühwein)|hot|a|DE|mug|-|red_wine 5,orange .15,sugar .5,cinnamon .25|slow|Warm the wine with orange slices, sugar, cinnamon and cloves. Keep it under a simmer or the alcohol cooks off.
Glögg|hot|a|SE|mug|-|red_wine 4.5,vodka .5,sugar .5,cinnamon .25,raisins .25|slow|Warm the wine with the spices and sugar, add the vodka at the end, and serve with raisins and almonds in the cup.
Moose milk|punch|a|CA|punch cup|-|whisky .75,dark_rum .75,coffee_liq .5,milk 3,ice_cream 3|bowl|Whisk the spirits into the milk, then fold in the softened ice cream. Grate nutmeg on top.
Mimosa|punch|a|US|flute|-|sparkling 3,oj 3|flutes|Cold orange juice first, then the sparkling wine. Do not stir.
Bellini|cocktail|a|IT|flute|-|prosecco 4,peach_nectar 2|flutes|Peach nectar in the glass, top slowly with cold prosecco.
Aperol spritz|cocktail|a|IT|wine glass|i|prosecco 3,aperol 2,club_soda 1,orange .1|wine|Ice in the glass, then prosecco, Aperol and a splash of soda. Orange slice.
Hugo|cocktail|a|DE|wine glass|i|prosecco 4,elderflower .75,club_soda 1,lime .25,mint .08|wine|Mint and lime in the glass with ice, then the syrup, prosecco and soda.
Kir royale|cocktail|a|FR|flute|-|sparkling 5,cassis .5|flutes|Cassis in the glass, top with cold sparkling wine.
French 75|cocktail|a|FR|flute|-|gin 1,lemon .35,sugar .25,sparkling 3|shaker|Shake the gin, lemon juice and sugar with ice, strain into the glass, top with sparkling wine.
Margarita|cocktail|a|US|rocks glass|i|tequila 2,triple_sec 1,lime 1|shaker|Shake with ice and strain over fresh ice. Salt on half the rim, so people can choose.
Paloma|cocktail|a|MX|tall glass|i|tequila 2,grapefruit_soda 4,lime .5|jigger|Tequila and lime over ice, top with grapefruit soda, pinch of salt.
Michelada|cocktail|a|MX|tall glass|i|beer 1,lime 1,tomato_juice 2,hot_sauce .1|pitcher|Lime, tomato juice and hot sauce in a salt-rimmed glass with ice, then the cold beer.
Mojito|cocktail|a|US|tall glass|i|white_rum 2,lime 1,sugar .35,mint .12,club_soda 3|muddler|Press the mint with the sugar and lime, add rum and ice, top with soda.
Daiquiri|cocktail|a|US|coupe|-|white_rum 2,lime 1,sugar .35|shaker|Shake hard with ice and strain. Three ingredients, so the lime has to be fresh.
Caipirinha|cocktail|a|BR|rocks glass|i|cachaca 2,lime 1,sugar .5|muddler|Cut the lime into wedges, press it with the sugar in the glass, fill with ice and cachaça.
Piña colada|cocktail|a|US|tall glass|i|white_rum 2,pineapple 3,coconut_cream .12|blender|Blend with a cup of ice per drink until smooth.
Mai tai|cocktail|a|US|rocks glass|i|white_rum 1,dark_rum 1,triple_sec .5,lime 1,sugar .25|shaker|Shake with ice, pour over crushed ice, mint on top.
Old fashioned|cocktail|a|US|rocks glass|i|bourbon 2,sugar .15,bitters .02,orange .08|jigger|Stir the sugar and bitters with a splash of water, add bourbon and one big ice cube, orange peel on top.
Whiskey sour|cocktail|a|US|rocks glass|i|bourbon 2,lemon .5,sugar .35|shaker|Shake with ice and strain over fresh ice.
Mint julep|cocktail|a|US|julep cup|i|bourbon 2.5,sugar .35,mint .15|muddler|Press the mint with the sugar, pack the cup with crushed ice, pour the bourbon over.
Moscow mule|cocktail|a|US|copper mug|i|vodka 2,ginger_beer 4,lime .5|mugs|Vodka and lime over ice in the mug, top with ginger beer.
Cosmopolitan|cocktail|a|US|coupe|-|vodka 1.5,triple_sec .75,cranberry 1,lime .5|shaker|Shake with ice and strain.
Espresso martini|cocktail|a|AU|coupe|-|vodka 1.5,coffee_liq 1,coffee .35,sugar .15|shaker|Shake hard with fresh, cooled espresso and ice so it foams, then strain.
Bloody Mary|cocktail|a|US|tall glass|i|vodka 2,tomato_juice 4,lemon .25,hot_sauce .1,celery 1|pitcher|Stir the juice, lemon and seasoning in a pitcher ahead. Vodka goes into each glass, so drivers can skip it.
Caesar|cocktail|a|CA|tall glass|i|vodka 1.5,clamato 4,lime .25,hot_sauce .1,celery 1|pitcher|Rim the glass with celery salt, add ice, vodka, Clamato, hot sauce and Worcestershire.
Gin and tonic|cocktail|a|UK|tall glass|i|gin 2,tonic 4,lime .25|jigger|Lots of ice, gin, then cold tonic down the side of the glass.
Pimm's cup|punch|a|UK|tall glass|i|pimms 2,lemon_lime 4,cucumber 1,strawberries 1,orange .1,mint .08|pitcher|One part Pimm's to two parts lemon soda in a pitcher with the fruit, cucumber, mint and plenty of ice.
Negroni|cocktail|a|IT|rocks glass|i|gin 1,campari 1,vermouth 1,orange .08|jigger|Equal parts, stirred over ice, orange peel.
Singapore sling|cocktail|a|SG|tall glass|i|gin 1.5,cherry_liq .5,pineapple 3,lime .5,grenadine .25,club_soda 1|shaker|Shake everything but the soda with ice, strain over fresh ice, top with soda.
Whisky highball|cocktail|a|JP|tall glass|i|whisky 1.5,club_soda 5,lemon .1|jigger|Glass full of ice, whisky, then very cold soda. One gentle stir.
Lemon sour|cocktail|a|JP|tall glass|i|vodka 1.5,lemon .75,sugar .15,club_soda 4|jigger|Lemon juice and spirit over ice, top with soda. Sharp and not sweet.
Szarlotka|cocktail|a|PL|tall glass|i|vodka 1.5,apple_juice 5,cinnamon .1|jigger|Vodka over ice, top with cloudy apple juice, pinch of cinnamon.
Radler|cocktail|a|DE|tall glass|-|beer .5,lemon_lime 6|pitcher|Half cold lager, half cold lemon soda.
Hot spiked cider|hot|a|US|mug|-|apple_cider 6,bourbon 1.5,cinnamon .25|slow|Warm the cider with cinnamon in a slow cooker. Bourbon goes into each mug, so kids and drivers get plain cider.
Irish coffee|hot|a|IE|mug|-|irish 1.5,coffee .5,brown_sugar .25,cream 1|whisk|Sugar and whiskey in a warm glass, hot coffee, then lightly whipped cream floated on top.
Eggnog|punch|a|US|punch cup|-|eggnog 4,bourbon 1|bowl|Cold eggnog in the bowl, bourbon or rum on the side, nutmeg on top.
Lemonade|free|n|US|tall glass|i|lemon 1.25,sugar 1|pitcher|Dissolve the sugar in a little hot water, add the lemon juice and about 6 fl oz of cold water per glass.
Sweet iced tea|free|n|US|tall glass|i|tea_bags .5,sugar .75,lemon .1|dispenser|Steep the tea strong, stir in the sugar while it is hot, then add cold water and chill.
Arnold Palmer|free|n|US|tall glass|i|tea_bags .3,lemon .6,sugar .6|dispenser|Half iced tea, half lemonade.
Shirley Temple|free|n|US|tall glass|i|ginger_ale 6,grenadine .5,lime .1|none|Ginger ale over ice, grenadine, a cherry if you have one.
Sherbet punch|free|n|US|punch cup|-|sherbet 2.5,lemon_lime 4,pineapple 2|bowl|Scoops of sherbet in the bowl, pour the juice and the soda over them just before serving. Kids remember this one.
Virgin mojito|free|n|US|tall glass|i|lime 1,sugar .35,mint .12,club_soda 5|muddler|Press the mint with sugar and lime, fill with ice and soda.
Watermelon agua fresca|free|n|MX|tall glass|i|watermelon 6,lime .25,sugar .25|blender|Blend the watermelon with about 3 fl oz of water per glass, lime and sugar. Strain and chill.
Agua de Jamaica|free|n|MX|tall glass|i|hibiscus .25,sugar .75,lime .1|dispenser|Simmer the hibiscus flowers 10 minutes, strain, sweeten, add cold water and chill.
Mint lemonade (limonana)|free|n|AE|tall glass|i|lemon 1,sugar .75,mint .2|blender|Blend the lemon juice, sugar and mint leaves with ice and a little water until slushy.
Mango lassi|free|n|IN|tall glass|-|mango_pulp .1,yogurt 4,milk 2,sugar .25|blender|Blend until smooth and serve cold.
Apple spritzer (Apfelschorle)|free|n|DE|tall glass|-|apple_juice 4,club_soda 4|none|Half cloudy apple juice, half sparkling water, both cold.
Kids' punch (Kinderpunsch)|hot|n|DE|mug|-|apple_juice 4,oj 2,tea_bags .15,cinnamon .25|slow|Warm the juices with fruit tea and cinnamon. It smells like mulled wine and everybody can drink it.
Hot chocolate|hot|n|US|mug|-|milk 7,hot_cocoa 1,marshmallows .25|slow|Warm the milk, whisk in the cocoa, keep it on the warm setting.
Hot apple cider|hot|n|US|mug|-|apple_cider 7,cinnamon .25,orange .08|slow|Warm it with cinnamon and orange slices and keep it on low.
Masala chai|hot|n|IN|mug|-|tea_bags 1,milk 4,sugar .35,cinnamon .15|none|Simmer the tea with crushed spices and water, add the milk and sugar, bring it back up and strain.
`;
const DGROUP={punch:'Punches and pitchers',cocktail:'Cocktails',free:'No alcohol',hot:'Warm drinks'};
const PLACE={US:'USA',CA:'Canada',MX:'Mexico',BR:'Brazil',UK:'UK',IE:'Ireland',DE:'Germany',FR:'France',IT:'Italy',ES:'Spain',SE:'Sweden',PL:'Poland',JP:'Japan',IN:'India',AU:'Australia',SG:'Singapore',AE:'Middle East'};
const DGEAR={bowl:['Punch bowl with ladle','punch bowl with ladle'],pitcher:['Large glass pitcher','glass pitcher 2 quart'],dispenser:['Drink dispenser with spigot','beverage dispenser with spigot'],shaker:['Cocktail shaker set','cocktail shaker set with jigger'],jigger:['Jigger','cocktail jigger'],muddler:['Muddler','cocktail muddler'],mugs:['Copper mugs','moscow mule copper mugs set'],flutes:['Champagne flutes','champagne flutes set'],wine:['Large wine glasses','large wine glasses set'],blender:['Blender','countertop blender'],slow:['Slow cooker','slow cooker 6 quart'],whisk:['Balloon whisk','balloon whisk'],none:null};
const DRINKS=DRINK_RAW.trim().split('\n').map(l=>{const a=l.split('|');return{name:a[0],g:a[1],alc:a[2]=='a',co:a[3],glass:a[4],ice:a[5]=='i',ing:a[6].split(',').map(x=>{const j=x.lastIndexOf(' ');return[x.slice(0,j),+x.slice(j+1)]}),gear:a[7],how:a[8]}});
