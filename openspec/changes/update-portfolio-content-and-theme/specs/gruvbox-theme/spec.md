# Gruvbox Material Theme Specification

## ADDED Requirements

### Requirement: Gruvbox Material Color Palette
The site SHALL use the Gruvbox Material color palette with medium contrast as the visual theme.

#### Scenario: Dark mode colors applied
- **WHEN** the user's system preference is dark mode
- **THEN** the background color is `#282828` (Gruvbox bg0)
- **AND** the primary text color is `#d4be98` (Gruvbox fg0)
- **AND** accent colors use Gruvbox Material dark palette (red: `#ea6962`, orange: `#e78a4e`, yellow: `#d8a657`, green: `#a9b665`, aqua: `#89b482`, blue: `#7daea3`, purple: `#d3869b`)

#### Scenario: Light mode colors applied
- **WHEN** the user's system preference is light mode
- **THEN** the background color is `#fbf1c7` (Gruvbox light bg0)
- **AND** the primary text color is `#654735` (Gruvbox light fg0)
- **AND** accent colors use Gruvbox Material light palette

### Requirement: Syntax Highlighting Theme
Code blocks SHALL use Gruvbox Material colors for syntax highlighting.

#### Scenario: Code block displays with Gruvbox colors
- **WHEN** a code block is rendered in a blog post
- **THEN** keywords are displayed in red (`#ea6962` dark / `#c14a4a` light)
- **AND** strings are displayed in green (`#a9b665` dark / `#6c782e` light)
- **AND** comments are displayed in grey (`#928374`)
- **AND** identifiers are displayed in the foreground color

### Requirement: Interactive Element Styling
Links, buttons, and hover states SHALL use Gruvbox accent colors for visual feedback.

#### Scenario: Link hover state
- **WHEN** a user hovers over a link
- **THEN** the link color changes to a Gruvbox accent color
- **AND** the transition is smooth (not instant)

#### Scenario: Text selection
- **WHEN** a user selects text on the page
- **THEN** the selection background uses a Gruvbox accent color (yellow or orange recommended)
- **AND** the selected text remains readable

### Requirement: Prose Content Styling
Blog post content SHALL be styled with Gruvbox-appropriate neutral tones for comfortable reading.

#### Scenario: Blog post body text
- **WHEN** a blog post is rendered
- **THEN** paragraph text uses Gruvbox foreground colors
- **AND** headings use slightly brighter foreground for hierarchy
- **AND** code blocks use Gruvbox background colors for contrast
- **AND** borders and dividers use Gruvbox grey tones
