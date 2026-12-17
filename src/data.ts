export const PHONE = '+91 9886094611'
export const WA =
  'https://wa.me/919886094611?text=' +
  encodeURIComponent('Hi Knowx, I am interested in the AI Electronics & Embedded Internship. Please share details.')

export const nav = [['Tracks', 'tracks'], ['Curriculum', 'curriculum'], ['Projects', 'projects'], ['Technology', 'tech'], ['FAQ', 'faq']]
export const chips = ['12–16 weeks', 'Full-time', 'Hands-on product development', 'ECE / EEE / related branches', 'Bangalore']
export const stats = [['Est. 2005', 'Industry experience'], ['Bangalore', 'Innovation hub'], ['3 tracks', 'One product-focused path'], ['12–16 weeks', 'Mentor-guided learning']]

export const why = [
  ['🛠️', 'Learn by building', 'Turn concepts into working features, tested prototypes and practical engineering habits.'],
  ['🧭', 'Guided development', 'Work through a clear roadmap with mentor feedback at each stage of your product.'],
  ['🚀', 'A portfolio product', 'Finish with documented work, a live or recorded demo, and a project you can explain in interviews.'],
]

export const learn: [string, string, string][] = [
  ['⚡', 'Embedded C & firmware', 'Write efficient embedded C for microcontrollers and real hardware interfaces.'],
  ['🔌', 'STM32 & ESP32', 'Build industrial control and connected products on modern microcontrollers.'],
  ['📡', 'IoT & wireless', 'Use Wi-Fi, BLE and MQTT for cloud-connected device communication.'],
  ['🧩', 'PCB design', 'Go from schematic and component selection to layout and design documentation.'],
  ['⏱️', 'RTOS & debugging', 'Learn multitasking, timing, interrupts and reliable firmware workflows.'],
  ['🤖', 'Edge AI basics', 'Explore intelligent sensing, TinyML and AI-enabled embedded products.'],
]

export type Project = { area: string; title: string; text: string; stack: string[]; icon: string }
export const projects: Project[] = [
  { icon: '🔋', area: 'Automotive / EV', title: 'EV battery monitoring', text: 'Measure voltage, current and temperature, and raise safety alerts on a live dashboard.', stack: ['STM32', 'Sensors', 'Firmware', 'Dashboard'] },
  { icon: '❄️', area: 'Cold chain / logistics', title: 'Cold storage IoT data logger', text: 'Log temperature and humidity in a cold room and alert when readings go out of range.', stack: ['ESP32', 'Sensors', 'MQTT', 'Cloud'] },
  { icon: '🏭', area: 'Industrial IoT', title: 'Universal IoT equipment gateway', text: 'Connect different machines and sensors through one gateway that sends data to the cloud.', stack: ['ESP32', 'RS485', 'MQTT', 'Gateway'] },
  { icon: '🌱', area: 'Smart agriculture', title: 'Low-cost smart farm automation', text: 'Monitor soil moisture and control irrigation automatically with low-cost sensors.', stack: ['ESP32', 'Sensors', 'IoT', 'Relay'] },
  { icon: '🚗', area: 'Automotive', title: 'CAN automotive monitoring', text: 'Read and display vehicle data over a CAN bus, the way a car’s electronic units share information.', stack: ['STM32', 'CAN bus', 'Firmware', 'Debugging'] },
  { icon: '🔐', area: 'Consumer security', title: 'Low-cost IoT home security', text: 'Build a door and motion alert system that sends instant notifications to your phone.', stack: ['ESP32', 'PIR sensor', 'Wi-Fi', 'Alerts'] },
]

export const phases: Phase[] = [
  { name: 'Phase 1', range: 'Weeks 1–4', title: 'Embedded foundations', text: 'How microcontrollers, signals, sensors and protocols work together on real hardware.', weeks: [
    ['Embedded systems foundations', 'First embedded program and hardware setup documentation'],
    ['Embedded C and GPIO control', 'GPIO-based mini control project'],
    ['Sensors and hardware interfaces', 'Sensor data acquisition module'],
    ['Communication protocols', 'Multi-peripheral communication demo'],
  ] },
  { name: 'Phase 2', range: 'Weeks 5–8', title: 'Firmware, IoT and product engineering', text: 'Add timing, multitasking, connectivity and PCB design to turn working firmware into a product.', weeks: [
    ['Timers, interrupts and PWM', 'Real-time control application'],
    ['RTOS and multitasking fundamentals', 'Multi-tasking firmware demonstration'],
    ['IoT connectivity and cloud communication', 'Connected IoT device prototype'],
    ['PCB design fundamentals', 'PCB schematic and layout files'],
  ] },
  { name: 'Phase 3', range: 'Weeks 9–12', title: 'Intelligent product prototype', text: 'Plan, build, test and present a capstone prototype with an intelligent feature.', weeks: [
    ['Product architecture and system design', 'Capstone design document'],
    ['AI-assisted engineering and Edge AI concepts', 'Intelligent feature proposal for the capstone'],
    ['Capstone product development', 'Working prototype version 1'],
    ['Testing, demo and portfolio preparation', 'Final demo, project report and portfolio assets'],
  ] },
]

export const tools: [string, string[]][] = [
  ['Microcontrollers', ['STM32', 'ESP32', 'Arduino', 'ARM Cortex-M']],
  ['Programming', ['Embedded C', 'C++', 'Python', 'MicroPython']],
  ['Product development', ['KiCad', 'EasyEDA', 'GitHub', 'PlatformIO']],
  ['IoT and communication', ['MQTT', 'Wi-Fi', 'BLE', 'UART / I2C / SPI']],
  ['Debugging and test', ['Serial monitor', 'Logic analyser', 'Multimeter', 'Oscilloscope']],
  ['AI and intelligent systems', ['Edge AI', 'TinyML', 'Edge Impulse', 'AI-assisted engineering']],
]

export const takeaways = [
  ['Practical, track-focused experience', 'Build with the tools and workflows used in your chosen field.'],
  ['Guided mini-projects', 'Weekly exercises that turn new concepts into working features.'],
  ['One documented capstone', 'A complete product with design notes, tests and a clear demo.'],
  ['Portfolio-ready assets', 'Organized project files and code you can share with recruiters.'],
  ['Modern development workflows', 'Practice version control, iteration, testing and technical documentation.'],
  ['Internship completion certificate', 'Issued when you meet the programme requirements.'],
]

export const info = [
  ['Eligibility', 'Students from engineering, computer science and related technical backgrounds are welcome to apply. Track prerequisites are discussed during counselling.'],
  ['Duration', '12-week and 16-week tracks may be available depending on the batch schedule.'],
  ['Mode', 'Practical learning with product-development activities. Delivery format and lab schedule are confirmed during counselling.'],
  ['Location', 'Bangalore. Exact centre and batch details are shared after your enquiry.'],
  ['Selection', 'Applicants are contacted based on eligibility, seat availability and programme fit.'],
  ['Fee', 'Programme investment and options are shared during counselling, based on your track and batch.'],
]

export const faq = [
  ['Who can apply for this internship?', 'Students from engineering, computer science and related technical backgrounds can apply. Track fit and any prerequisites are confirmed during counselling.'],
  ['Is this an online or offline internship?', 'The programme includes practical, mentor-guided product development in Bangalore. The exact delivery format and schedule are confirmed during counselling.'],
  ['What is the duration of the internship?', 'There are 12-week and 16-week tracks, depending on the batch schedule.'],
  ['Will I work on real projects?', 'Yes. You complete guided mini-projects and build a capstone in your selected track.'],
  ['Do I need prior experience?', 'No. The curriculum starts with track foundations and builds toward a complete capstone. Any track-specific prerequisites are discussed before enrolment.'],
  ['Will I receive a certificate?', 'Students who meet the attendance, project and completion requirements receive an internship completion certificate.'],
  ['Are fees displayed on this page?', 'No. Fees are shared during counselling, based on your track and batch.'],
  ['How do I contact Knowx quickly?', `Call ${PHONE}.`],
]

type Phase = { name: string; range: string; title: string; text: string; weeks: [string, string][] }
export type TrackId = 'iot' | 'fullstack' | 'agentic'
export type Track = {
  id: TrackId
  applicationDomain: 'IoT / Embedded' | 'Full Stack' | 'AI'
  name: string
  icon: string
  tagline: string
  description: string
  heroBadge: string
  heroTitle: string
  heroHighlight: string
  chips: string[]
  learn: [string, string, string][]
  projects: Project[]
  phases: Phase[]
  tools: [string, string[]][]
  projectsTitle: string
  projectsSub: string
  curriculumTitle: string
  curriculumSub: string
  techTitle: string
  techSub: string
}

export const tracks: Track[] = [
  {
    id: 'iot',
    applicationDomain: 'IoT / Embedded',
    name: 'Electronics & IoT',
    icon: '⌁',
    tagline: 'From circuit to connected product',
    description: 'Design, prototype and connect real-world electronic products with embedded firmware, PCB workflows and IoT.',
    heroBadge: 'Now accepting applications, 2026–27 batch',
    heroTitle: 'Don’t just complete your internship.',
    heroHighlight: 'Build a real electronic product.',
    chips,
    learn,
    projects,
    phases,
    tools,
    projectsTitle: 'The kind of products you can learn to build.',
    projectsSub: 'Representative directions. Your final project scope depends on the batch, hardware availability and mentor guidance.',
    curriculumTitle: 'A structured path from fundamentals to product prototype.',
    curriculumSub: 'Every week combines concepts, guided lab work, tools and a practical deliverable.',
    techTitle: 'Learn with the tools used in modern product development.',
    techSub: 'The programme introduces practical engineering workflows, not just theory.',
  },
  {
    id: 'fullstack',
    applicationDomain: 'Full Stack',
    name: 'Full Stack Development',
    icon: '</>',
    tagline: 'From first component to live product',
    description: 'Build a polished web application end to end: responsive frontend, reliable backend, database, authentication and deployment.',
    heroBadge: 'Build and launch a complete web product',
    heroTitle: 'Go beyond tutorials.',
    heroHighlight: 'Ship a full-stack product.',
    chips: ['12–16 weeks', 'Frontend + backend', 'Guided capstone', 'Portfolio-ready', 'Bangalore'],
    learn: [
      ['🎨', 'Modern frontend', 'Build accessible, responsive interfaces with React, TypeScript and reusable components.'],
      ['🔌', 'APIs and backend', 'Design REST APIs, handle validation and connect your user interface to real services.'],
      ['🗃️', 'Databases and auth', 'Model relational data, manage user sessions and protect application routes.'],
      ['🧪', 'Testing and quality', 'Catch regressions, handle edge cases and improve reliability with practical tests.'],
      ['🚀', 'Deploy and iterate', 'Ship a working application, gather feedback and refine the product experience.'],
      ['🤝', 'Team-ready workflow', 'Use Git, code review, documentation and incremental delivery like a product team.'],
    ],
    projects: [
      { icon: '📋', area: 'Productivity', title: 'Team project workspace', text: 'Create a collaborative issue tracker with accounts, projects, task status and activity history.', stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'] },
      { icon: '🛍️', area: 'Commerce', title: 'Online storefront', text: 'Build a product catalogue and shopping flow with search, cart, order management and an admin view.', stack: ['React', 'REST API', 'Database', 'Auth'] },
      { icon: '📅', area: 'Scheduling', title: 'Appointment booking app', text: 'Let users browse availability, book a time slot and manage upcoming appointments.', stack: ['React', 'Node.js', 'SQL', 'Deployment'] },
      { icon: '📊', area: 'Analytics', title: 'Personal finance dashboard', text: 'Track transactions, categorize spending and explore clear summaries in a responsive dashboard.', stack: ['TypeScript', 'Charts', 'API', 'PostgreSQL'] },
      { icon: '🎓', area: 'Education', title: 'Learning portal', text: 'Create a course portal with learner profiles, progress tracking and protected content.', stack: ['React', 'Authentication', 'REST API', 'Testing'] },
      { icon: '💬', area: 'Community', title: 'Knowledge-sharing hub', text: 'Publish and discover community posts with search, moderation and member profiles.', stack: ['Full stack', 'Search', 'Database', 'Git'] },
    ],
    phases: [
      { name: 'Phase 1', range: 'Weeks 1–4', title: 'Web and frontend foundations', text: 'Learn the browser platform and build the first responsive, interactive parts of your product.', weeks: [
        ['Web foundations: HTML, CSS and JavaScript', 'Responsive multi-page interface'],
        ['JavaScript and TypeScript essentials', 'Typed interactive feature with validation'],
        ['React components and application state', 'Reusable component-based app'],
        ['User experience, accessibility and Git', 'Accessible prototype and version-controlled repository'],
      ] },
      { name: 'Phase 2', range: 'Weeks 5–8', title: 'Backend, APIs and data', text: 'Create the services, database and user flows that make an application useful beyond the browser.', weeks: [
        ['Backend foundations and REST APIs', 'Documented API with request validation'],
        ['Relational database design and SQL', 'Database schema and connected data flow'],
        ['Authentication, authorization and security basics', 'Protected user journey with role-aware access'],
        ['Frontend and backend integration', 'End-to-end feature backed by persistent data'],
      ] },
      { name: 'Phase 3', range: 'Weeks 9–12', title: 'Full-stack capstone and launch', text: 'Plan, test and deploy a complete application, then prepare it for a portfolio walkthrough.', weeks: [
        ['Product requirements and application architecture', 'Capstone scope and architecture notes'],
        ['Capstone implementation and code review', 'Working full-stack product increment'],
        ['Testing, debugging and deployment', 'Deployed application with key flows tested'],
        ['Demo, documentation and portfolio preparation', 'Project README, demo and portfolio assets'],
      ] },
    ],
    tools: [
      ['Frontend', ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React']],
      ['Backend', ['Node.js', 'REST APIs', 'Express', 'Request validation']],
      ['Data and auth', ['SQL', 'PostgreSQL', 'Supabase', 'Authentication']],
      ['Quality', ['Git', 'GitHub', 'Browser DevTools', 'Automated testing']],
      ['Product delivery', ['Responsive design', 'Accessibility', 'Code review', 'Documentation']],
      ['Deployment', ['Environment configuration', 'Build pipelines', 'Web hosting', 'Monitoring basics']],
    ],
    projectsTitle: 'Build products people can actually use.',
    projectsSub: 'Explore capstone directions spanning useful frontend experiences, persistent data and real application workflows.',
    curriculumTitle: 'A practical route from web foundations to a deployed product.',
    curriculumSub: 'Each phase combines core concepts, guided implementation and a clear project deliverable.',
    techTitle: 'A modern full-stack toolkit, learned through practice.',
    techSub: 'Work across the browser, API, database and deployment workflow.',
  },
  {
    id: 'agentic',
    applicationDomain: 'AI',
    name: 'Agentic AI Engineering',
    icon: '✳',
    tagline: 'Design agents that reason, use tools and deliver',
    description: 'Create useful AI agents that work with tools and knowledge, with evaluation, clear safeguards and human oversight built in.',
    heroBadge: 'Explore practical, responsible Agentic AI',
    heroTitle: 'Move beyond AI chat.',
    heroHighlight: 'Build agents that get work done.',
    chips: ['12–16 weeks', 'LLMs + tool use', 'Safety-aware workflows', 'Guided capstone', 'Bangalore'],
    learn: [
      ['🧠', 'LLMs and structured prompts', 'Understand model capabilities, context windows, structured outputs and prompt iteration.'],
      ['🧰', 'Tools and agent workflows', 'Connect models to carefully scoped tools with clear inputs, outputs and permissions.'],
      ['📚', 'Knowledge and retrieval', 'Ground answers in supplied documents and make sources visible to users.'],
      ['🔁', 'State and orchestration', 'Design multi-step workflows with explicit state, control flow and recovery paths.'],
      ['🧪', 'Evaluation and reliability', 'Test agent behavior with representative cases, traces and measurable criteria.'],
      ['🛡️', 'Safety and human oversight', 'Set tool boundaries, handle failures and require human approval for consequential actions.'],
    ],
    projects: [
      { icon: '🔎', area: 'Research', title: 'Source-grounded research agent', text: 'Gather information from an approved source set, summarize findings and link each claim to its source.', stack: ['LLM', 'Search tools', 'RAG', 'Evaluations'] },
      { icon: '📨', area: 'Operations', title: 'Human-approved inbox assistant', text: 'Classify requests, draft a response and queue it for a person to review before sending.', stack: ['Tool use', 'Human review', 'Python', 'Audit trail'] },
      { icon: '📄', area: 'Knowledge', title: 'Document Q&A agent', text: 'Answer questions over a curated knowledge base, show supporting passages and say when evidence is missing.', stack: ['Embeddings', 'Retrieval', 'Citations', 'FastAPI'] },
      { icon: '🧭', area: 'Planning', title: 'Trip planning workflow agent', text: 'Turn user preferences into a proposed itinerary using read-only tools and an explicit approval step.', stack: ['Agent workflow', 'Tool schemas', 'State', 'Guardrails'] },
      { icon: '🛠️', area: 'Developer tools', title: 'Codebase onboarding assistant', text: 'Use a bounded set of repository search tools to explain project structure with links to relevant files.', stack: ['Python', 'Search tools', 'LLM', 'Evaluation'] },
      { icon: '📈', area: 'Analytics', title: 'Data exploration copilot', text: 'Answer questions over a sample dataset using read-only queries and explain results in plain language.', stack: ['SQL tools', 'Read-only', 'Python', 'Human review'] },
    ],
    phases: [
      { name: 'Phase 1', range: 'Weeks 1–4', title: 'Python, LLM and agent foundations', text: 'Build the programming and model foundations for useful, testable AI applications.', weeks: [
        ['Python and application foundations', 'Small, tested Python application'],
        ['LLM concepts, prompting and structured outputs', 'Prompted workflow with validated output'],
        ['Model APIs, context and error handling', 'Reliable model integration with clear failure handling'],
        ['Agent patterns and tool calling', 'Single-agent prototype with a bounded tool'],
      ] },
      { name: 'Phase 2', range: 'Weeks 5–8', title: 'Knowledge, orchestration and guardrails', text: 'Give agents the right context and workflow while keeping behavior observable and controlled.', weeks: [
        ['Retrieval-augmented generation and source grounding', 'Knowledge assistant with visible source references'],
        ['Agent state, control flow and orchestration', 'Multi-step workflow with explicit state transitions'],
        ['Tool permissions, validation and human approval', 'Guarded tool flow with a human confirmation step'],
        ['Tracing, test cases and agent evaluation', 'Evaluation set and trace-based improvement report'],
      ] },
      { name: 'Phase 3', range: 'Weeks 9–12', title: 'Agentic AI capstone and deployment', text: 'Develop a useful agentic application with clear boundaries, measurable behavior and a human-ready demo.', weeks: [
        ['Capstone requirements and agent architecture', 'Scope, threat boundaries and workflow design'],
        ['Agent implementation and knowledge integration', 'Working agent with tested tools and grounded context'],
        ['Evaluation, failure handling and deployment', 'Evaluation results and deployed demo environment'],
        ['Human review, final demo and portfolio preparation', 'Documented agent demo, limitations and portfolio assets'],
      ] },
    ],
    tools: [
      ['Programming and APIs', ['Python', 'FastAPI', 'Pydantic', 'REST APIs']],
      ['Agent workflows', ['Tool calling', 'State machines', 'Workflow orchestration', 'Human approval']],
      ['Knowledge systems', ['Embeddings', 'Vector search', 'RAG', 'Source grounding']],
      ['Quality and evaluation', ['Test datasets', 'Tracing', 'Agent evaluation', 'Error analysis']],
      ['Safety and reliability', ['Tool permissions', 'Input validation', 'Audit logs', 'Fallback paths']],
      ['Engineering workflow', ['Git', 'GitHub', 'Environment variables', 'Deployment basics']],
    ],
    projectsTitle: 'Build useful agents, not unchecked automation.',
    projectsSub: 'Prototype real workflows with scoped tools, visible evidence, measurable behavior and human approval where it matters.',
    curriculumTitle: 'A safety-aware path from LLM basics to an evaluated agent.',
    curriculumSub: 'Progress from model integrations to grounded, tool-using workflows with explicit safeguards.',
    techTitle: 'Learn the building blocks behind modern agentic systems.',
    techSub: 'Practice model integration, orchestration, retrieval and evaluation as one product workflow.',
  },
]
