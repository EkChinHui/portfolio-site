## ADDED Requirements

### Requirement: Welcome on the first homepage visit
The homepage SHALL greet new visitors in the hero without blocking navigation or moving the existing content.

#### Scenario: First visit
- **WHEN** the browser has no recorded visit to the homepage
- **THEN** the portrait has a speech bubble that reads “Welcome! Feel free to look around.”
- **AND** the visitor can immediately explore the work or get in touch

#### Scenario: Return visit
- **WHEN** the browser has recorded a previous homepage visit
- **THEN** the homepage displays its usual introduction without the greeting
