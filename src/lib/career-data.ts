export const careerCatalog=[
 {slug:"software-developer",name:"Software Developer",interests:["technology","problem-solving"],skills:["Programming fundamentals","Problem solving","Git and collaboration"]},
 {slug:"data-analyst",name:"Data Analyst",interests:["technology","research","problem-solving"],skills:["Spreadsheet analysis","SQL basics","Data visualization"]},
 {slug:"product-designer",name:"Product Designer",interests:["design","technology","people"],skills:["User research","Wireframing","Visual design"]},
 {slug:"community-organizer",name:"Community Organizer",interests:["people","leadership","writing"],skills:["Communication","Event planning","Facilitation"]},
 {slug:"content-creator",name:"Content Creator",interests:["writing","design","people"],skills:["Writing and editing","Storytelling","Digital publishing"]},
 {slug:"researcher",name:"Researcher",interests:["research","problem-solving","writing"],skills:["Research methods","Critical thinking","Clear writing"]},
 {slug:"entrepreneur",name:"Social Entrepreneur",interests:["leadership","problem-solving","people"],skills:["Problem discovery","Project planning","Communication"]}
];
export const skillsForCareer=(slug:string)=>careerCatalog.find(c=>c.slug===slug)?.skills??[];
export const courseCatalog=[
 {id:"00000000-0000-4000-8000-000000000101",title:"Programming Foundations",description:"Build confidence with core coding concepts and small exercises.",skills:["Programming fundamentals","Problem solving"],url:"https://www.khanacademy.org/computing/computer-programming",task:"Create a small program that solves a real everyday problem."},
 {id:"00000000-0000-4000-8000-000000000102",title:"SQL for Data Exploration",description:"Practice querying, filtering, and joining data.",skills:["SQL basics","Data visualization"],url:"https://sqlbolt.com/",task:"Find and explain three useful patterns in a public dataset."},
 {id:"00000000-0000-4000-8000-000000000103",title:"Designing for People",description:"Learn the basics of user research and interface design.",skills:["User research","Wireframing","Visual design"],url:"https://www.figma.com/resource-library/",task:"Sketch a simple screen that helps a learner track progress."},
 {id:"00000000-0000-4000-8000-000000000104",title:"Clear Writing Practice",description:"Use short exercises to make ideas easier to understand.",skills:["Writing and editing","Storytelling","Clear writing"],url:"https://www.coursera.org/learn/writing-for-the-web",task:"Write a 150-word guide that helps a new student take one next step."},
 {id:"00000000-0000-4000-8000-000000000105",title:"Project Planning Basics",description:"Turn a goal into a small, achievable project plan.",skills:["Project planning","Event planning","Problem discovery"],url:"https://www.atlassian.com/agile/project-management",task:"Make a one-week plan for a small community or school project."},
 {id:"00000000-0000-4000-8000-000000000106",title:"Communicating and Facilitating",description:"Practice listening, sharing ideas, and helping groups work together.",skills:["Communication","Facilitation","User research"],url:"https://www.skillsyouneed.com/ips/communication-skills.html",task:"Plan five questions for a short conversation with someone about their work."}
];
