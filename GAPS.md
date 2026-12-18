# Gaps

The gap index: one line per thing the design system lacks, written at the moment someone needed it: `- <Thing>: <what it must do>`. When a gap closes, delete its line in the change that ships the answer, and update the component's status in `DESIGN.md`.

## Open

### Components

- Desk scene: the hero 3D centrepiece Loan asked for, Loan at the desk with the sushi on it. Who makes the model and in which tool (three.js shapes in code, Blender, MagicaVoxel) is not decided.
- Theme toggle: built in `prototype/` as a round icon button (moon in dark, sun in light), the change carried by the Sweep. Loan has not reviewed the form or the labels.
- Photo backdrop: built in `prototype/` with proposed values: opacity .5, blur 18px, sharp down to 30% of the panel height, gone at 96%, kept to the right half so no text sits on it; at 820px and below it is a band 16rem high under the card. Loan has not reviewed the values, and none of them is a token yet.
- Rails, hatch and grain: built in `prototype/`, not reviewed by Loan. The prototype also draws the hatch at the top of panels two to five, which `DESIGN.md` does not say.
- Experience list colour: `DESIGN.md` gives unselected companies `--faint`, which its own rule refuses for text a visitor must read (2.0:1 in the light theme). The prototype uses `--muted-foreground`.
- Blossom shading: the blossoms are drawn flat in `--sakura`. The lighter centre and deeper edge of the earlier prototype have no token.
- Engraving face: the name on the chopsticks in `prototype/scene.js` is drawn in Yusei Magic, a font `DESIGN.md` does not declare.

### Assets

- Company photos: none for Vertuoza or masana care. `assets/images/entreprises/` holds Candriam, Cognacq-Jay, Framatome, Orano and TF1.
- School photos: none for ESGI, EFFICOM, AFORP or FERRANDI Paris. The background panel of the prototype shows the TF1 dining room as a stand-in.

### Decisions

- Prototype accepted as the base (Loan, 2026-12-17): "we have the base", with "a few things" Loan does not like, not listed yet, to be fixed during implementation. The unreviewed lines above stay open until Loan names them.
- Stack migration: Pages Router, React 18 and Tailwind 3 today; the move to App Router, React 19 and Tailwind 4 is proposed, not approved.
- Enforcement: no palette audit, token test, lint rule or CI check holds the rules in `DESIGN.md`. It waits for the stack decision.
- Gap tracking beyond this file: whether gaps also become GitHub issues, and under which label.
- Exception marker: the comment prefix that allows a literal value where no token fits.
- Copy for recruiters: the contact panel still speaks to clients ("Got a project in mind?") while `PRODUCT.md` puts recruiters first.
