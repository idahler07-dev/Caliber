# Caliber · design review 157

Review the first usable screen with the browser chrome visible. The original dashboard made the student scan past setup, a detached Cal message, five equal Start buttons and several unrelated progress indicators. The main question is whether someone can choose the next action without understanding how Caliber is organized.

## Decisions by surface

| Surface | Problem | Direction and acceptance test |
| --- | --- | --- |
| Home | Cal looked pasted onto a landscape. The CTA gave no clue where it led. | Give Cal a baseline on the paper sweep, keep the plane clear of his face, and name the next profile step. Check the longest step on a 320 px phone. |
| Practice | Five identical pills implied five equally urgent tasks. | Give the next session the strongest action. Let the remaining rows open directly. Check the entire row with a keyboard. |
| Scores and analytics | Date, goal and progress actions competed with setup. | Put the date with scores. Reserve the rising graph for measured performance and the flag for a future goal. Check the zero-data state separately. |
| Navigation | Fine detail vanished in the collapsed rail. Test dots looked like a keypad. | Use a book silhouette for SAT. Check the active state in grayscale at actual size. Keep fine illustration detail out of the rail. |
| Chat | A second mascot during the first message broke continuity. | Follow one Cal from welcome to reply. Test fast sends, new chat, delayed replies and reduced motion. Keep the original face and body. |
| SAT bank | Generic cards concealed the difference between a source and a subject. | Keep the open textbook and the white curve on graphite. Keep solved counts scoped to the chosen source. Check both subjects when one has no results. |
| Vocabulary | A filter stack used up the study area. Long status labels lost letters. | Prioritize the word, reveal and grading controls. Check the longest word in each filter, including the final card. |
| Applications and essays | Empty panels gave no reason to act. | Give each empty state one relevant object and a specific action. Use a folder for starting an application and a pen for writing. Remove the large prompt once work exists. |
| Colleges and aid | A second landscape competed with the hero. Unlabeled add controls made saving ambiguous. | Keep the campus compact, show saved state clearly and explain how to populate cost comparisons. Verify with long college names and unknown aid. |
| Landing | Repeated boxed counters and forced phone scrolling delayed the product. | Make the numbers direct links. Give the preview a manual chapter switch on phones. Check keyboard focus and desktop chapter position after resizing. |
| Tools | Generic headers made unrelated tools look interchangeable. | Pair each tool with its subject. Check that the first input and its unit stay legible at 320 px. |

## Art direction for another pass

Use the six-object GPT Image sheet as a shape study. Draw with charcoal silhouettes, saturated orange folds, warm paper and unprinted negative space. Start with the smallest deployed size. Squint until secondary details disappear. The book spine, flag, aircraft, dome, folder tab and nib must still identify six distinct actions. Remove decorative ticks that merge at that size. Redraw paths by hand, separate moving groups and inspect the exported SVG on both the card and plain white.

Treat the edge sweep as part of the composition. Align its tangent with the object base. Leave room between the illustration and both card edges. Never cover the next action. Let the clock lines extend and bars rise once on entry. Keep the final frame readable with motion disabled.

## Remaining judgment calls

The setup drawing still takes substantial height on a short phone. If the first practice task disappears below the fold in usability testing, shrink the scene before shrinking the labels. The Cal starter grid repeats objects from elsewhere. Test whether students choose a prompt faster with the drawings. If the pictures distract, remove the secondary illustrations first.

Local previews use demo data and a simulated Cal reply. A production-sized catalog, live AI streaming, paid states and every authenticated data combination still need separate checks.

## Independent review of 483ad9d

These are subjective scores from three AI reviewers before the corrective pass. They describe the local screenshots, including empty states. They are not usability study results.

| Reviewer | Scores out of ten |
| --- | --- |
| Visual critic | Cal 9, Applications 8.5, Home desktop 8, Home 390 8, Cal reply 8, Colleges 7.5, Profile 7, Home 320 7 |
| Product designer | Home 8, Landing 7.5, Metrics 7, SAT prep 7, English converter 7, Essay grader 6, GPA converter 8, Round checker 5.5 |
| Student perspective | SAT overview 8, Bank 8, Caliber Bank 5, Topics 7, Vocabulary 9, Progress 5, Essays 8, Money 6, Deadlines 4, College list 7 |

### Coordinator decisions

1. Protect the first task. Reclaim the 15 px mobile gutter, tighten the greeting and scene, and remove session numbers on very narrow phones. The Start action must clear the bottom navigation.
2. Put the result first. Collapse the add form when deadlines exist. Keep the college time alongside local time because choosing the wrong date can cost an application. Show conflict counts over the mobile round plan and jump directly to the full analysis.
3. Explain skill mastery. Overall accuracy counts answers equally. Mastery weights recent attempts more heavily. Keep practice links and recenter the selected section on viewport changes.
4. Consolidate repeated UI. Route back from Caliber topics to the main bank. Preserve old deep links. Group profile shortcuts on one surface, shorten the mobile essay editor and remove the repeated phone signup beside the SAT sample.
5. Still worth testing with students: whether a budget estimate should be possible before saving a school, how to show long essay prompts sooner, and whether the landing preview remains crisp on low-density displays.
