# Design: Portfolio Content and Gruvbox Material Theme

## Context
This change transforms a generic Next.js portfolio starter into a personalized portfolio for Ek Chin Hui, an AI Engineering Lead. The visual identity shifts from a plain black/white theme to Gruvbox Material, a popular color scheme known for its eye-friendly contrast.

## Goals
- Populate all pages with accurate professional information from CV
- Implement Gruvbox Material color scheme (dark medium contrast as default)
- Maintain light/dark mode support using Gruvbox variants
- Keep implementation simple and maintainable

## Non-Goals
- Adding new pages beyond home, projects, blog
- Implementing complex animations or transitions
- Adding a CMS or database for content management
- Creating a custom font or typography system

## Decisions

### Color Implementation Strategy
**Decision**: Use CSS custom properties for colors, extend Tailwind with Gruvbox palette.

**Rationale**: CSS custom properties allow easy theme switching and are already used for syntax highlighting. Extending Tailwind enables using colors in utility classes like `bg-gruvbox-bg0`.

**Alternatives considered**:
1. Inline hex values everywhere - Rejected: Hard to maintain, no dark/light switching
2. Tailwind-only approach - Rejected: Harder to integrate with existing CSS custom properties

### Gruvbox Material Variant Selection
**Decision**: Use "material" palette with "medium" contrast for dark mode, matching light variant for light mode.

**Rationale**: Medium contrast is the default and provides good readability without eye strain. The "material" palette (vs "original" or "mix") offers softer tones better suited for extended reading.

### Content Structure
**Decision**: Keep content inline in components rather than extracting to data files.

**Rationale**: With only 6-7 projects and minimal content, data files add unnecessary indirection. If content grows significantly, refactoring to data files is straightforward.

## Gruvbox Material Color Reference

### Dark Mode (Medium Contrast)
```
Backgrounds:
  bg_dim:  #1b1b1b  (dimmed background)
  bg0:     #282828  (main background)
  bg1:     #32302f  (elevated surfaces)
  bg2:     #32302f  (same as bg1)
  bg3:     #45403d  (higher elevation)
  bg4:     #45403d  (same as bg3)
  bg5:     #5a524c  (highest elevation)

Foregrounds:
  fg0:     #d4be98  (primary text)
  fg1:     #ddc7a1  (secondary text)

Greys:
  grey0:   #7c6f64  (muted text)
  grey1:   #928374  (subtle text)
  grey2:   #a89984  (light grey)

Accents:
  red:     #ea6962
  orange:  #e78a4e
  yellow:  #d8a657
  green:   #a9b665
  aqua:    #89b482
  blue:    #7daea3
  purple:  #d3869b
```

### Light Mode (Medium Contrast)
```
Backgrounds:
  bg0:     #fbf1c7  (main background)
  bg1:     #f2e5bc  (elevated surfaces)
  bg2:     #d5c4a1  (higher elevation)

Foregrounds:
  fg0:     #654735  (primary text)
  fg1:     #4f3829  (secondary text)

Accents (adjusted for light bg):
  red:     #c14a4a
  orange:  #c35e0a
  yellow:  #b47109
  green:   #6c782e
  aqua:    #4c7a5d
  blue:    #45707a
  purple:  #945e80
```

## Syntax Highlighting Mapping
Map sugar-high's CSS variables to Gruvbox colors:
- `--sh-keyword`: red (`#ea6962` dark / `#c14a4a` light)
- `--sh-string`: green (`#a9b665` dark / `#6c782e` light)
- `--sh-comment`: grey1 (`#928374`)
- `--sh-class`: yellow (`#d8a657` dark / `#b47109` light)
- `--sh-identifier`: fg0 (`#d4be98` dark / `#654735` light)
- `--sh-property`: orange (`#e78a4e` dark / `#c35e0a` light)
- `--sh-sign`: grey2 (`#a89984`)
- `--sh-jsxliterals`: aqua (`#89b482` dark / `#4c7a5d` light)
- `--sh-entity`: blue (`#7daea3` dark / `#45707a` light)

## Risks / Trade-offs
- **Alpha dependencies**: Tailwind CSS 4.0 alpha may have breaking changes. Mitigation: Stick to stable Tailwind features.
- **Color accessibility**: Gruvbox is designed for eye comfort, not WCAG contrast ratios. Mitigation: Use fg0/bg0 for primary text which has sufficient contrast.

## Open Questions
- Should the selection highlight use a Gruvbox accent color (yellow/orange) or keep the current blue?
- Should project cards link to external demos/repos or just describe the projects?
