# Doomsday Trainer

A small practice app for John Conway's Doomsday rule. Tap **New date** and a random date appears as the clock starts. Then tap the day of the week. The app tells you if you were right, gives the correct day if you weren't, shows how long you took, and lists the Doomsday steps that get to the answer.

It works offline and can be installed to your phone's home screen.

## Publish on GitHub Pages

1. Create a new repository on GitHub and upload every file in this folder, including the `fonts`, `icons` and `splash` folders.
2. In the repository, open **Settings → Pages**. Set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save.
3. About a minute later the app is live at `https://<your-username>.github.io/<repo-name>/`.

## Install on your phone

- **iPhone:** open the link in Safari, tap Share, then **Add to Home Screen**. Open it from the Home Screen icon: that's what gives you the full-screen app with no Safari bar. If you added an older version before, delete it and add it again to pick up the new icon and launch screen.
- **Android:** open the link in Chrome and tap **Install app**, or use the menu and choose **Add to Home screen**.

## Making changes

The app saves a copy of itself for offline use and refreshes that copy in the background each time it opens. After you push a change, it appears the second time you open the app. If you add or rename files, list them in `FILES` in `sw.js` and bump `CACHE` (for example from `doomsday-v7` to `doomsday-v8`).

## Drills

The **Drills** tab has flash cards for each step of the method. Each drill asks the same facts in several ways, mixed together:

- **Century anchor days:** the 1800s to its anchor day; any year to its century's anchor day; and back again (which century has a Wednesday anchor?).
- **Month doomsdays:** a month to its doomsday date; a date to its month (whose doomsday is the 11th?); "is May 9 a doomsday?"; and the closest doomsday to a date. January and February come in common and leap-year versions.
- **12 times table:** 5 × 12, 60 ÷ 12, 12 × ? = 60 and 60 ÷ ? = 12.
- **Quick math:** turn each kind on or off at the top.
  - Subtracting: 27 − 11, 11 + ? = 27, and how many days apart Jul 11 and Jul 27 are.
  - Dividing by 12: 50 ÷ 12 with a remainder, just the whole 12s, just the remainder, and fill-in-the-blank (12 × 4 + ? = 50).
  - Adding: the year's numbers as a sum, the sum turned into a day, and a whole year ('64) as dozens + left over + leap years.
  - Leap years: is it a leap year, is it divisible by 4, and the next leap year after a given year.
- **Numbers to days:** 0 to 49 as a day (21 is Sunday, 16 is Tuesday); a day to the matching number from a list; and counting on (Thursday + 10).

Cards never move on by themselves. Answer, read the result, then press **Next card** (or Enter). A wrong answer shows the right one and the trick for it, and that card comes back a few cards later. There's no finish line: the cards keep coming for as long as you like. Each drill also has a **How to remember** section with the tricks.

## Settings

On the Dates tab, tap the sliders icon at the top right. You can turn on cheat sheets (month doomsdays, the 12 times table up to 96, and century anchor days), choose the range of years, and reset your stats. Years can be a wide span (1600–2399), one century (the 1900s), one decade from the 1900s to the 2090s (the 1990s), or **Custom…**, where you type any From and To years between 1583 and 9999.

## Keyboard

On the Dates tab, `0`–`6` picks a day (Sunday is 0, matching the Doomsday numbering) and `N` or `Space` gives a new date. In the drills, type the answer and press `Enter`, then `Enter` again for the next card. Days are `0`–`6`, `R` adds a remainder, and `Y` or `N` answers a yes-or-no card. Month and list cards are tap only.

## Credits

Set in [Archivo](https://github.com/Omnibus-Type/Archivo), licensed under the SIL Open Font License (`fonts/OFL.txt`).
