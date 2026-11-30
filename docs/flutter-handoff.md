# Flutter Handoff Guide

> How to translate this prototype into production Flutter code. Intended for Flutter engineers reading the prototype as a living specification.

---

## Architecture Mapping

The prototype uses Next.js with a structure that intentionally mirrors Flutter's clean architecture:

| Prototype Layer | Flutter Equivalent |
|---|---|
| `app/app/[route]/page.tsx` | `lib/view/[feature]/[feature]_page.dart` |
| `components/` (stateful) | `lib/view/_widget/` stateful widgets |
| `components/` (stateless) | `lib/view/_widget/` stateless widgets |
| `lib/types/index.ts` | `lib/entity/` domain models |
| `lib/mock-data/` | `lib/adapter/` repository implementations |
| `lib/utils.ts` | Utility functions across layers |
| State in `useState` | `lib/view_model/` BLoC/Cubit state |
| Page-level data fetching | `lib/use_case/` use cases |

---

## Design Token Mapping

> **Superseded in part.** `active-listening` now gets its tokens generated from the `design-system` repo (`rps design-sync --ref vX.Y.Z` → `lib/view/theme/design_tokens.dart`). Use the generated classes, not the hex values below. The block below is kept to show how roles map to ThemeData.

The prototype pins the official token file and maps it to generated CSS. Active-listening generates `lib/view/theme/design_tokens.dart` from the same release. Consume those generated constants; do not restate values in a second Dart theme file. The new typography and weight classes follow the mapping proposal in the official design-system PR.

```dart
// Import the generated file from active-listening.
import 'package:active_listening/view/theme/design_tokens.dart';

ThemeData halosightDarkTheme = ThemeData(
  colorScheme: ColorScheme(
    brightness: Brightness.dark,
    // Brand primaries
    primary: DesignColors.brandCoral,
    primaryContainer: DesignColors.brandCoralLight,
    onPrimary: DesignColors.textInverse,
    secondary: DesignColors.neonindigo,
    secondaryContainer: DesignColors.neonindigoLight,
    onSecondary: DesignColors.textInverse,
    tertiary: DesignColors.indigo,
    onTertiary: DesignColors.textPrimary,
    error: DesignColors.semanticError,
    onError: DesignColors.textPrimary,
    // Surfaces
    surface: DesignColors.darkSecondary,
    onSurface: DesignColors.textPrimary,
    surfaceContainerLow: DesignColors.darkPrimary,
    surfaceContainerHigh: DesignColors.darkTertiary,
    onSurfaceVariant: DesignColors.textMuted,
    outline: DesignColors.alphaWhite10,
  ),
  scaffoldBackgroundColor: DesignColors.background,
  fontFamily: DesignFonts.sans,
);

// Brand extension colors not mapped to M3 ColorScheme roles
class HalosightColors extends ThemeExtension<HalosightColors> {
  final Color brandTealLight;
  final Color brandTeal;
  final Color brandTealDark;

  const HalosightColors({
    required this.brandTealLight,
    required this.brandTeal,
    required this.brandTealDark,
  });

  static const defaults = HalosightColors(
    brandTealLight: DesignColors.brandTealLight,
    brandTeal: DesignColors.brandTeal,
    brandTealDark: DesignColors.brandTealDark,
  );

  @override
  HalosightColors copyWith({Color? brandTealLight, Color? brandTeal, Color? brandTealDark}) =>
      HalosightColors(
        brandTealLight: brandTealLight ?? this.brandTealLight,
        brandTeal:      brandTeal      ?? this.brandTeal,
        brandTealDark:  brandTealDark  ?? this.brandTealDark,
      );

  @override
  HalosightColors lerp(HalosightColors? other, double t) => this;
}
// Usage: Theme.of(context).extension<HalosightColors>()!.brandTeal
```

---

## Typography Mapping

Typography composites are generated as `TextStyle` constants from the official token file. CSS properties are generated from those same composites.

```dart
TextStyle heading = DesignTypography.heading1;
TextStyle body = DesignTypography.textBase;
TextStyle emphasizedBody = DesignTypography.textBaseBold;
FontWeight semibold = DesignFontWeights.semibold;

// Flutter TextStyle has no textTransform field.
String eyebrowLabel = switch (DesignTypographyTransforms.eyebrow) {
  'uppercase' => label.toUpperCase(),
  _ => label,
};
```

**No orphans (required).** Wrapped text must never leave one word alone on its last line. The prototype gets this from CSS `text-wrap: pretty`; Flutter has no built-in equivalent, so bind the last two words with a non-breaking space before rendering. Do it once, inside the shared text widget (and button/label widgets), so no screen has to remember:

```dart
extension NoOrphans on String {
  /// Joins the last two words with U+00A0 so the final line always has at least two words.
  String noOrphans() {
    final trimmed = trimRight();
    final i = trimmed.lastIndexOf(' ');
    if (i <= 0) return this; // one word: nothing to bind
    return '${trimmed.substring(0, i)}\u00A0${trimmed.substring(i + 1)}';
  }
}

// AppText (the shared Text wrapper) applies it to every multi-line string:
Text(maxLines == 1 ? text : text.noOrphans(), style: style, maxLines: maxLines);
```

Apply it to dynamic and AI-generated strings as well as static copy. Single-line, ellipsized text is exempt.

Use the generated elevation values in shared widgets:

```dart
BoxDecoration(boxShadow: DesignElevation.elevation3);
```

---

## Icons

The prototype uses **Material Symbols Rounded** as a variable font. In Flutter, use the `material_symbols_icons` package which provides the same icon set.

```yaml
# pubspec.yaml
dependencies:
  material_symbols_icons: ^4.0.0
```

```dart
import 'package:material_symbols_icons/symbols.dart';

// Prototype: <Icon name="home" />
Icon(Symbols.home)

// Prototype: <Icon name="star" fill size={32} />
Icon(Symbols.star, fill: 1, size: 32)

// Prototype: <Icon name="check" weight={300} size={20} />
Icon(Symbols.check, weight: 300, size: 20)
```

Icon names are identical between the prototype (`"home"`, `"sort"`, `"close"`) and the Flutter package (`Symbols.home`, `Symbols.sort`, `Symbols.close`).

### Custom SVG Icons

For Halosight-specific icons (chain, branch, standalone, menu), use `flutter_svg` or convert paths to `CustomPainter`:

| Prototype component | Flutter approach |
|---|---|
| `AccountTypeIcon` | `CustomPainter` — 3 variants (corporate/branch/standalone) |
| `MenuIcon` | `CustomPainter` or `flutter_svg` — 2 pill bars |

---

## Component Handoff

### Where this lands

This work **updates and replaces the existing shared library in `active-listening` at `lib/view/_widget/`**. It does not start a new repo or a parallel library. Where a production widget already exists, update it to match the prototype's spec. Where none exists, add a new widget in the right tier.

The production library is organized by atomic-design tier (see `active-listening/AGENTS.md`):

| Tier | What goes there |
|---|---|
| `atoms/` | Built only from raw Flutter primitives. No other `_widget/` dependency, no ViewModel. Buttons, pills, spinners, labels. |
| `molecules/` | A few atoms composed into a generic unit. Form fields, error and info boxes, list cards, tab rows. |
| `organisms/` | Larger, self-contained pieces with their own behavior. Sheets, dialogs, toasts, popover menus, search field. |
| `templates/` | A full page frame (today `HalosightScaffold`). |

A widget used by one feature, written in that feature's vocabulary, lives in `lib/feature/<feature_name>/view/` instead.

### Prototype labels → Flutter location

The labels are in `docs/component-inventory.md`.

| Label | Where it goes in Flutter |
|---|---|
| **Library** | `lib/view/_widget/`, in the tier that matches its composition |
| **Feature** | `lib/feature/<feature_name>/view/` |
| **Furniture** | Never converted. Prototype scaffolding only. |

### Where the spec lives

| Source | What it gives you |
|---|---|
| `/design-system` page (`app/app/design-system/page.tsx`) | Every component live, with variants and states. The visual spec. |
| `docs/component-registry.ts` | Per component: description, token paths, props, usage and anti-usage, suggested Flutter file. The written spec. |
| `FLUTTER HANDOFF` comment at the top of each component file | Widget type, state, data source, tokens, behavior notes. |
| `docs/component-inventory.md` | The conversion checklist: label, status and known drift for every component. |

The `flutterEquivalent` paths in the registry are suggestions, and many are flat (`lib/view/_widget/<name>.dart`). Put the widget in the tier folder that matches its composition.

### Per component

1. Open its area on `/design-system` and read its registry entry and handoff comment.
2. Look in `lib/view/_widget/` for an existing widget. Read its `///` dartdoc. Likely matches by name include `halosight_text_field`, `halosight_toast`, `halosight_bottom_sheet`, `halosight_popover_menu`, `halosight_confirm_dialog`, `search_field`, `halosight_list_card`, and the `atoms/button/` widgets. Confirm each match; don't assume.
3. If a widget exists, update it to the spec. If the two disagree on a decision, raise it with design instead of picking one.
4. If none exists, add one in the right tier with a `///` dartdoc.
5. Use the generated design tokens, never hex values copied from the prototype. Tokens are listed per component in the registry.

### Known drift to resolve while converting

These are recorded per row in `docs/component-inventory.md`. Examples:
- Hand-built teal buttons in `ConvertToAccountSheet` and `NoteSheet`. The prototype Button now has `fill="teal"`; use it.
- Hand-built round buttons in `AIReviewOverlay` and the close button in `AccountPickerSheet`.
- `CreateAccountSheet` duplicates `CreateLeadSheet`. Build one widget.
- `MiniCalendar` is a prototype stand-in. Flutter uses the platform date picker.

---

## Interaction Conventions

| Prototype pattern | Flutter equivalent |
|---|---|
| `Link href="/accounts"` | `GoRouter.go('/accounts')` or `Navigator.pushNamed` |
| `useState` for local UI state | `setState` in StatefulWidget or local Cubit |
| `active:opacity-60` | `GestureDetector` + `AnimatedOpacity` or `InkWell` |
| Slide-out drawer | `Drawer` widget or custom `AnimatedPositioned` |
| CSS `transition` on transform | `AnimationController` + `Tween` |
| `scroll-behavior: smooth` | `ScrollController.animateTo()` |
| Backdrop blur (`backdropFilter`) | `BackdropFilter(filter: ImageFilter.blur(...))` |

---

## Data Flow Convention

```
Prototype:                          Flutter:
mockAccounts (static)     →    Repository → UseCase → ViewModel → View
lib/types/Account.ts      →    lib/entity/account.dart
lib/mock-data/accounts.ts →    lib/adapter/account_repository_impl.dart
page.tsx state            →    AccountsViewModel (BLoC/Cubit)
```

---

## File Naming Conventions (Flutter)

- File names: `snake_case`
- Class names: `PascalCase`
- Method names: `camelCase`
- Test files: `{file_being_tested}_test.dart`
- Feature branches: `DELIVERY-{ticket}-short-description`

---

## Production Flutter Component Library

The library lives in `active-listening/lib/view/_widget/`, organized as `atoms/`, `molecules/`, `organisms/` and `templates/` (about 100 widget files as of 2026-11-20). List those folders and read each class's `///` dartdoc before building anything. The previous list in this section was out of date; the folder and its dartdoc are the source of truth.

---

*Last updated: 2026-11-23*
