# Polish round 7: small details only (Dec 21, 2026)

Daler's ask: look at every page at the pixel level, compare with top sites, and fix
small details only (icons, spacing, alignment, type, borders, states) so the site
feels like one product. No layout changes, no new sections, no palette change.
Landing, Cal and Home are approved (design/v3/HANDOFF.md): only fixes that are
plainly defects there.

## How the pages were checked
Live site at 1440 wide, page by page: landing, SAT prep, GPA converter, Explore,
a college page, sign-in, Home, My list, Applications. Compared with how Stripe,
Linear, OnePrep, Khan Academy and CollegeVine keep one header, one footer, one
button shape and one title size across marketing and app pages.

## What is inconsistent today
1. Two headers and two footers. The landing has the centred nav with pill buttons;
   SAT prep, tools, Explore, college pages, terms and privacy use an older header
   (left nav, square-ish buttons, "Tools") and an older footer.
2. Two button shapes. Landing and Home use pills; every other page uses 10px
   rectangles from the same Button component.
3. Page titles: Home's title is 32/40; every other app page title is 36/44.
4. Search shortcut: the sidebar always shows the Mac key, the public header shows
   Ctrl K on Windows. One rule: Mac shows the Mac key, everyone else Ctrl K.
5. Containers: SAT prep and tools are 1120 wide, Explore and college pages 1152.

## Fixes, page by page
### Every page
- One header and footer: public pages use the landing nav and footer (same links,
  same Free tools menu, pill buttons), with search kept on public pages and the
  trademark line kept in the footer's bottom line.
- Buttons: pill shape for sm, default and lg sizes, as on the landing and Home.
  Icon buttons keep their shape.
- App page titles (PageHeader): 32/40, 28/36 on phone, the same as Home.
- Sidebar search key follows the platform.

### Landing (approved, defects only)
- College band: NYU's mark had the word NYU inside it, so the name showed twice.
  The mark is now the torch alone.
- Essays row: the floating score card covered the right edge of Cal's notes. The
  notes column keeps clear of it.
- SAT row: "Reading and Writing" wrapped to two lines, so 720 and 730 sat at
  different heights. Scores now line up on one baseline.
- Three steps: the bottom of each preview card was cut mid-row. The card now fades
  out at the bottom.
- Footer line no longer leaves "one place." alone on a second line.

### Sign in
- The greyed Google button and its "isn't on yet" note are hidden until Google
  sign-in is turned on.
- The email box is as tall as the button under it (48).

### GPA converter
- Scale and Grade boxes are the same height (48).
- "Colleges near your GPA" is hidden when there are no colleges to show, instead
  of an empty card.

### Explore
- The sticky filter bar no longer shows a white strip on the stone page.

### SAT prep and tools
- Same container width as Explore and college pages, so edges line up with the
  header. SAT prep's headline uses the landing's display weight.

## Tools and assets used
- shadcn/ui-style Button (class-variance-authority), existing Caliber glyph icon set
  and ToolIcon tiles (components/icons), Motion for the existing reveals.
- Pillow to crop the NYU mark from the existing mono logo file.

## Not changed on purpose
- Page layouts, sections, colours, copy beyond the two hidden notes, Cal.
- Pages queued for redesign (issues 108 to 121) only get the shared fixes above.
