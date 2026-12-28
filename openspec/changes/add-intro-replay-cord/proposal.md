# Change: Let visitors replay the lamp intro

## Why
The intro plays once per browser, so nobody can see it again or show it to someone else.

## What Changes
- Hang the intro's cord from the menu on the home page. Pulling or clicking it plays the intro again.
- Leave it out for people who ask their device for less motion.

## Impact
- Affected specs: first-visit-intro
- Affected code: menu, site styles, `app/components/intro/`
- First visits, later visits and other pages work as before.
