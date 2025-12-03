# Portfolio Content Specification

## ADDED Requirements

### Requirement: Home Page Professional Introduction
The home page SHALL display the owner's name, current job title, company, and a professional bio summarizing their expertise and interests.

#### Scenario: Visitor views home page
- **WHEN** a visitor navigates to the home page
- **THEN** they see "Ek Chin Hui" as the name
- **AND** they see "AI Engineering Lead" as the title
- **AND** they see "Toppan Ecquaria" as the current company
- **AND** they see a bio mentioning AI/ML expertise, generative AI, and multi-agent systems

### Requirement: Projects Listing
The projects page SHALL display a list of notable projects with title, description, technologies used, and optional links.

#### Scenario: Visitor views projects page
- **WHEN** a visitor navigates to the projects page
- **THEN** they see at least 5 projects displayed
- **AND** each project shows a title, description, and technology tags
- **AND** projects include: Multi-Agent SDLC System, IPOS GenAI PoC, Government Auditing OCR, Fall Detection ML, The Social Census, StudySync

#### Scenario: Project card displays relevant details
- **WHEN** a project card is rendered
- **THEN** it shows the project title prominently
- **AND** it shows a 1-2 sentence description
- **AND** it shows technology tags (e.g., "Python", "PyTorch", "LangChain")
- **AND** it optionally shows external links (GitHub, demo) if available

### Requirement: Footer Social Links
The footer SHALL display links to professional profiles and contact information.

#### Scenario: Visitor views footer
- **WHEN** a visitor scrolls to the footer
- **THEN** they see a link to GitHub (github.com/ekchinhui)
- **AND** they see a link to LinkedIn (linkedin.com/in/ek-chin-hui)
- **AND** they see an email contact option (ekchinhui@gmail.com)
- **AND** they see an RSS feed link

### Requirement: Site Metadata
The site SHALL have accurate metadata for SEO and social sharing.

#### Scenario: Search engine indexes the site
- **WHEN** a search engine crawls the site
- **THEN** the page title includes "Ek Chin Hui"
- **AND** the meta description mentions AI Engineering Lead
- **AND** OpenGraph tags provide accurate preview information
