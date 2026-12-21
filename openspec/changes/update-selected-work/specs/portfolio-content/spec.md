## ADDED Requirements

### Requirement: Work on the homepage
The homepage SHALL show a persistent job title and a direct path to the selected work before experience, writing and personal interests.

#### Scenario: A visitor explores the portfolio
- **WHEN** a visitor follows Explore my work
- **THEN** the page shows Enterprise AI Work Assistant, StudySync and Vinyl Roulette
- **AND** the visitor can open the full six-project collection

### Requirement: Project presentation
The portfolio SHALL present each project with an illustration, a summary, technologies and labelled links where available.

#### Scenario: A visitor looks for project details
- **WHEN** a visitor opens the projects route
- **THEN** the page has its own title and sharing image
- **AND** Vinyl Roulette and S1 Helper link to their existing articles

### Requirement: Responsive reading
The site SHALL fit a 320px viewport and maintain legible text in both themes.

#### Scenario: A visitor reads on a narrow screen
- **WHEN** the viewport is 320 CSS pixels wide
- **THEN** the site navigation, project details and post dates fit without horizontal page scrolling
