# Tests for the Gerzsi app

    npm i jsdom            # anywhere outside the repo, then set NODE_PATH to its node_modules
    node pass/src/test/kids-toys.test.js pass/index.html

Walks the Kids tab (4 languages x 6 places x 12 cards) and the toy finder (every age x interest x budget),
checks for errors, untranslated strings, the right Amazon store and tag per language, five toy picks and a price band from 50 up.

Rebuild after changing anything in pass/src:

    git show 256c42e:pass/index.html > /tmp/base.html
    python3 pass/src/build.py /tmp/base.html pass/index.html
    # then bump the cache name in pass/sw.js (gerzsi-vNN) and copy index.html + sw.js to www/ on the the-pass-app branch

    node pass/src/test/pick.test.js pass/index.html      # "Not sure what to cook?" helper on the Timeline
    node pass/src/test/allergy.test.js pass/index.html   # "A guest has a food allergy": marks on the menu, invitation question
    node pass/src/test/allergy2.test.js pass/index.html  # allergy marks on the shopping list, in the sent list, the request to guests, the guest view
    node pass/src/test/shell.test.js pass/index.html     # Kids card folds (three later parts closed), header + side menu + settings sheet in all four languages
    node pass/src/test/home-trim.test.js pass/index.html # Party step 3: one line while the menu is empty, loss explanation folded; footer in four languages; "before the first guest" job in the countdown
    node pass/src/test/back.test.js pass/index.html      # Back button and gesture: closes sheets, steps back in Kids and Toys, Android App-plugin listener; Privacy sheet in four languages
    node pass/src/test/step2.test.js pass/index.html     # Party step 2: drink categories open from one "Drinks" chip; the invitation's closing date inside the guest list fold; the public privacy page in four languages

The public privacy page (pass/privacy.html, the address Google Play asks for) is written by `python3 pass/src/gen_privacy.py` from the same sentences as the app's Privacy sheet. Run it again after changing those sentences or their translations.
    node pass/src/test/new-party.test.js pass/index.html # "Start a new party" under the menu: hidden while the plan is empty, asks once, clears the plan, keeps own recipes and the language
    node pass/src/test/fav.test.js pass/index.html       # Favourites: star on every menu row, starred dishes and drinks wait under the search, one tap puts them back; kept when the plan is cleared
    node pass/src/test/toy-edit.test.js pass/index.html  # Toy finder: answers so far as buttons, one tap changes a single answer; step in words; Back from the change screen
    node pass/src/test/table3d.test.js pass/index.html   # See your table: button only with a menu, plan and dish kinds, four languages, sheet opens, falls back without WebGL, closes
    node pass/src/test/outdoors.test.js pass/index.html  # Outdoors: hub scene, Turn-Back Clock sums, First Cast rig and bite game, knot steps, SOS, Hot Spot, ticks, Amazon store and tag, four languages
    node pass/src/test/steps.test.js pass/index.html     # Party in four steps: one at a time, one leading button, ready menu straight to the list unless there is a warning, quick days, Back, four languages
    node pass/src/test/noamz.test.js pass/index.html     # the installed app shows and opens no Amazon anywhere (AMZAPPROVED in party-i18n.js turns it back on); the website keeps its links
    node pass/src/test/soon.test.js pass/index.html      # Countdown for a party 0 to 2 days away (short list, ticked jobs keep their words, frozen turkey), theme food on the food step and the rest folded on the plan step
