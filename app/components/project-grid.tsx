import Link from 'next/link'
import { PlayInView } from './play-in-view'
import { ProjectVisual, type Visual } from './project-visual'

type Project = {
  visual: Visual
  title: string
  description: string
  tags: string[]
  links: [string, string][]
}

// The first three appear on the homepage, in the same order.
const projects: Project[] = [
  {
    visual: 'assistant',
    title: 'Enterprise AI Work Assistant',
    description: 'Multiple agents work together across workplace tools. I oversee releases and lead client deployments, from setting up cloud infrastructure and single sign-on to training users.',
    tags: ['Claude', 'Amazon Bedrock', 'MCP', 'AWS'],
    links: [['Contact me', 'mailto:ekchinhui@gmail.com?subject=Enterprise%20AI%20Work%20Assistant']],
  },
  {
    visual: 'study',
    title: 'StudySync',
    description: 'A study planner for working professionals. Specialised agents turn a learner’s goals and available time into a curriculum, schedule study sessions and generate adaptive quizzes.',
    tags: ['Google ADK', 'Claude', 'FastAPI', 'React'],
    links: [
      ['Watch demo', 'https://youtu.be/WtnWqpxsJ_Q'],
      ['Source code', 'https://github.com/EkChinHui/StudySync'],
    ],
  },
  {
    visual: 'vinyl',
    title: 'Vinyl Roulette',
    description: 'Can’t decide what to play? Spin a record from your Discogs collection on a virtual turntable. I drew the grooves, tonearm and controls from scratch with Canvas.',
    tags: ['TypeScript', 'Canvas', 'React', 'Discogs API'],
    links: [
      ['Watch demo', 'https://github.com/user-attachments/assets/c341c3e7-4e83-42e2-b21f-c7c8d466a6db'],
      ['Source code', 'https://github.com/EkChinHui/vinyl-roulette'],
      ['Read article', '/blog/vinyl-roulette'],
    ],
  },
  {
    visual: 'school',
    title: 'S1 School Finder',
    description: 'A map for Singapore families comparing secondary schools. A Python scraper collects cut-off points for about 140 schools. Parents can filter by score, school type and distance.',
    tags: ['Python', 'React', 'Web scraping'],
    links: [
      ['Live demo', 'https://s1.ekchinhui.com/'],
      ['Source code', 'https://github.com/EkChinHui/s1-helper'],
      ['Read article', '/blog/s1-helper'],
    ],
  },
  {
    visual: 'pose',
    title: 'Real-Time Fall Detection',
    description: 'A mobile prototype that tracks body poses in video and uses the movement of key joints to detect falls in real time.',
    tags: ['OpenPose', 'OpenCV', 'PyTorch'],
    links: [['Source code', 'https://github.com/maxxyh/fall-detection-CS3244']],
  },
  {
    visual: 'census',
    title: 'The Social Census',
    description: 'A Q&A prototype for young people in Singapore to ask difficult questions about diversity and inclusion. Our team placed second at NUS Hack for Good 2021.',
    tags: ['React', 'Social impact'],
    links: [
      ['Source code', 'https://github.com/wenhaogoh/hack4good2021'],
      ['NUS feature', 'https://osa.nus.edu.sg/stories/the-social-census-creates-a-mobile-app-prototype-for-youths-to-ask-hard-questions-on-diversity-and-inclusion/'],
    ],
  },
]

export function ProjectGrid({ selected = false }: { selected?: boolean }) {
  const Heading = selected ? 'h3' : 'h2'
  return (
    <div className="project-grid">
      <PlayInView />
      {(selected ? projects.slice(0, 3) : projects).map(project => (
        <article className="project-card" key={project.visual}>
          <ProjectVisual visual={project.visual} />
          <div className="project-copy">
            <Heading>{project.title}</Heading>
            <p>{project.description}</p>
            <ul className="technologies">
              {project.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
            <div className="project-links">
              {project.links.map(([label, href]) => (
                <Link key={href} href={href} className="text-link">
                  {label}<span className="sr-only"> for {project.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
