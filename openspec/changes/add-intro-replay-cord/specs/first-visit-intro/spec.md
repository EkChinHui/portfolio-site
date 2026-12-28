# First Visit Intro Specification

## ADDED Requirements

### Requirement: Replay On Request
The home page SHALL let visitors play the intro again by pulling a cord that hangs from the menu.

#### Scenario: Visitor pulls the cord under the menu
- **WHEN** a visitor pulls, taps or clicks the cord, or presses Enter while it has focus
- **THEN** the intro plays from the start, even if the lava lamp is paused
- **AND** a paused lamp is still paused afterwards

#### Scenario: Visitor prefers less motion
- **WHEN** the visitor's device asks for less motion
- **THEN** the cord is not shown

#### Scenario: Visitor is on another page
- **WHEN** the visitor is reading a project or a post
- **THEN** the cord is not shown
