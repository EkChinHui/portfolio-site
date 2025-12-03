# Change: Update Portfolio Content and Gruvbox Material Theme

## Why
The portfolio site currently has placeholder content ("TODO: fill in") and uses a generic black/white theme. It needs to be populated with Ek Chin Hui's professional information and styled with the Gruvbox Material color scheme for a distinctive, eye-friendly aesthetic.

## What Changes

### Content Updates
- **Home page**: Add professional bio, current role (AI Engineering Lead at Toppan Ecquaria), and key highlights
- **Projects page**: Populate with notable projects (Multi-Agent SDLC System, IPOS GenAI PoC, Government Auditing OCR, Fall Detection ML, The Social Census, StudySync)
- **Footer**: Update social links (GitHub, LinkedIn, email)
- **Metadata**: Update site title, description, and OpenGraph data

### Theme Updates
- **Color palette**: Replace black/white theme with Gruvbox Material (dark medium contrast)
  - Background: `#282828` (bg0), `#32302f` (bg1/bg2), `#45403d` (bg3/bg4)
  - Foreground: `#d4be98` (fg0), `#ddc7a1` (fg1)
  - Accents: red `#ea6962`, orange `#e78a4e`, yellow `#d8a657`, green `#a9b665`, aqua `#89b482`, blue `#7daea3`, purple `#d3869b`
- **Syntax highlighting**: Update code block colors to match Gruvbox Material
- **Light mode**: Implement Gruvbox Material light variant for users preferring light themes

## Impact
- Affected specs: `portfolio-content`, `gruvbox-theme` (new)
- Affected code:
  - `app/page.tsx` - Home page content
  - `app/projects/page.tsx` - Projects listing
  - `app/components/footer.tsx` - Social links
  - `app/global.css` - Theme colors and syntax highlighting
  - `app/layout.tsx` - Metadata and base theme classes
  - `tailwind.config.ts` - Custom color palette (if needed)
