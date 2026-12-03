# Leicester Work Experience Week

Student and staff resources for the TechFirst AI Apprenticeship Pathway work experience week (MEGA · IN4 Group), hosted on GitHub Pages.

Start at `index.html`, the hub page that links to everything.

| Page | Used | For |
| --- | --- | --- |
| `index.html` | All week | Hub: one link to every resource |
| `createai.html` | Monday morning | CreateAI micro:bit scenario cards |
| `explorer.html` | Monday afternoon | Meet the Employers, the AI Budget secret vote and the case starter |
| `slide-helper.html` | Tuesday | What goes on each slide, with a worked example |
| `copilot.html` | Tuesday | Copilot prompt cards and data rules |
| `risk-check.html` | Tuesday 10:40 | Risk Check for Slide 5 (staff can show model answers) |
| `checklist.html` | Wednesday morning | Deck checklist, 4-minute rehearsal timer, feedback card |
| `employer-questions.html` | Wednesday afternoon | For employers: pitch format and question prompts (not in the student menu) |

## Staff area

`staff.html` (linked as "Staff" in the footer) is password-protected. It holds the Canva delivery decks (Wednesday has a Week 1 and a Week 2 version), Risk Check model answers, the Wednesday run sheet (with a Week 1 / Week 2 switch), the phone timekeeper screen, team arrangements and Ollie's check-in times. Nothing needs printing.

The staff pages are published **encrypted**: nothing readable is in them until the right password is typed, so viewing the page source doesn't help. Once unlocked, they stay open until the browser tab is closed, or someone presses **Lock**.

- The password is shared by Ollie. It is not stored in this repo.
- The readable versions live in `staff-src/`, which is never committed. To change a staff page or the password, edit `staff-src/` and run `STAFF_PASSWORD='...' python3 tools/build_staff.py`. To get `staff-src/` back on another computer, run the same command with `--unlock`.
- **Running order:** staff type team numbers and departments into the table on the run sheet. It's saved on that laptop only, so fill it in on the presenting laptop.

## Saved work

Everything students type is saved in their own browser on that laptop. Nothing is sent anywhere.

## Canva

| Design | Link |
| --- | --- |
| Monday deck | https://canva.link/ydzk4gt36klgyc9 |
| Tuesday deck | https://canva.link/15i9kw907ce4yls |
| Wednesday deck, Week 1 (12 teams, 8-minute slots) | https://www.canva.com/d/SbtprNIjSlvQm3f |
| Wednesday deck, Week 2 (10 teams, 9-minute slots) | https://canva.link/d6t5njo5o8q0mi9 |
| Student template, L2 | https://canva.link/p6c5i462nzj7vpv |
| Student template, L3 | https://canva.link/9ubvd95384aawuk |
| Worked example (Meridian Leisure Centre) | https://canva.link/980gecwkgt9latp |

## Turning on GitHub Pages

Settings → Pages → Build and deployment → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save. The site appears at `https://olliemooreeducation.github.io/leicester-work-experience/` after a minute or two.

## Branding

TechFirst colours and Roboto throughout. Logos are in `assets/` (TechFirst Colour 1 on white, Colour 2 on purple; IN4 Group; MEGA).
