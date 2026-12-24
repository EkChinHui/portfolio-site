# First Visit Intro Specification

## ADDED Requirements

### Requirement: First Visit Welcome
The site SHALL greet a visitor who opens the home page for the first time with a lamp they can switch on, and SHALL then turn into the landing page.

#### Scenario: Visitor pulls the cord
- **WHEN** a first-time visitor opens the home page and pulls the cord, or clicks, swipes, scrolls or presses Enter
- **THEN** the lamp lights the words "Welcome" and "I'm Chin Hui. Feel free to look around."
- **AND** the view dives into the lamp, whose wax becomes the site's background
- **AND** the landing page arrives, ready to use

#### Scenario: Visitor does nothing
- **WHEN** a first-time visitor has not touched the cord after five seconds
- **THEN** the lamp switches on by itself

#### Scenario: Visitor skips
- **WHEN** the visitor presses Skip or Escape
- **THEN** the view goes straight to the dive into the landing page

### Requirement: Once Per Visitor
The intro SHALL play once per browser and SHALL never delay anyone it is not meant for.

#### Scenario: Returning visitor
- **WHEN** a visitor who has seen the lamp opens the home page
- **THEN** the landing page opens at once, as it did before the intro existed

#### Scenario: Visitor arrives on another page
- **WHEN** someone opens a project, a post or a link to a section of the home page
- **THEN** that page opens at once

#### Scenario: Visitor prefers less motion
- **WHEN** the visitor's device asks for less motion, or they have paused the lava lamp
- **THEN** the landing page opens at once

#### Scenario: Scripts are late or missing
- **WHEN** the intro cannot start within a few seconds
- **THEN** the landing page is shown without it
