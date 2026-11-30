# Replacing the Flutter widget library

*A proposal from Nate for Reed to react to. November 30, 2026.*

**The ask:** update our existing widgets in `active-listening/lib/view/_widget/` to match the prototype, one at a time, keeping the atomic-design folders. No new repo, no parallel library, no big-bang swap.

## What we're working with

As of `develop` on Nov 24 (`c8f6eed3`):

- 106 Dart files in `_widget/`, and 63 test files for them.
- I found no golden (screenshot) tests, so a visual break could pass CI.
- Some widgets are used very widely:

| Widget | Files that import it | Test files that import it |
| --- | --- | --- |
| `halosight_button` | 57 | 15 |
| `halosight_error_box` | 34 | 2 |
| `halosight_spinner` | 30 | 5 |
| `halosight_text_field` | 26 | 2 |
| `halosight_bottom_sheet` | 22 | 5 |
| `halosight_toast` | 14 | 1 |

These counts come from import lines, so treat them as a rough guide to risk.

## Proposed rules

1. **One widget per PR.** A break stays small and easy to undo.
2. **Keep the name, folder and inputs** where possible, so screens that use it don't change.
3. **If inputs must change,** update every caller in the same PR. Nothing stays half-converted.
4. **Screenshot before and after** in each PR. Design signs off on the look.
5. **A new widget goes in the tier that fits it.** Single-feature widgets go in `lib/feature/<name>/view/`.
6. **Colors come from generated design tokens,** never copied hex values.
7. **Golden tests before the widely used widgets.** A golden test saves a screenshot of the widget and fails CI if its look changes. Add them to button, text field and spinner before replacing them, so a visual break can't slip through.

## When one widget is done

- It matches the `/design-system` page in every state listed there.
- The PR has before and after screenshots, and design has signed off.
- Every caller still works; tests pass, including any golden tests.
- Its row in `docs/component-inventory.md` is checked off.

## Proposed order

1. **Tokens.** [design-system PR 8](https://github.com/halosight/design-system/pull/8) (button label colors) is merged as v0.7.0. Re-sync the app to it. One visible change: labels on teal buttons are now white (`color.text.on-teal`), which the prototype already uses.
2. **Pilot with one lower-risk widget,** such as toast, to test the process. No golden tests needed for the pilot.
3. **Widely used basics:** button, text field, spinner, error box. Golden tests first (rule 7).
4. **Bigger pieces:** bottom sheet, popover menu, confirm dialog, list card.
5. **Feature screens:** capture, AI review, account sheets, then the newer account pieces: coaching points and the Grow / Protect records.

## Where the spec lives

In the `halosight-prototype` repo, on `main`:

- `/design-system` page: every component live, with its states.
- `docs/component-registry.ts`: description, tokens, inputs and usage.
- `docs/component-inventory.md`: the checklist and known gaps. Its labels are still my proposal.
- `docs/flutter-handoff.md`: how prototype pieces map to Flutter.

## Questions for you

- Does this approach work, or would you do it differently?
- Are golden tests on button, text field and spinner enough, or are there others you'd guard first?
- Which widgets worry you most?
- Is toast the right pilot?
- How should we flag places where the spec and the app disagree?
