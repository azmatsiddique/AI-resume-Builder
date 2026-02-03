// This file will handle the filling of the LaTeX template
// For now, it defines the types and basic replacement logic

// Define the Resume Data Structure (matching the JSON from Gemini)
export interface ResumeData {
    personalInfo: {
        name: string;
        email: string;
        phone: string;
        links: string[];
    };
    summary: string;
    experience: {
        company: string;
        role: string;
        duration: string;
        bullets: string[];
    }[];
    education: {
        institution: string;
        degree: string;
        year: string;
    }[];
    skills: string[];
    projects: {
        name: string;
        description: string;
        techStack: string[];
    }[];
}


export function generateLatexSource(data: ResumeData): string {
    const sanitize = (str: string) => {
        if (!str) return "";
        return str.replace(/&/g, "\\&")
            .replace(/%/g, "\\%")
            .replace(/\$/g, "\\$")
            .replace(/#/g, "\\#")
            .replace(/_/g, "\\_")
            .replace(/{/g, "\\{")
            .replace(/}/g, "\\}");
    };

    const experienceSection = data.experience.map(exp => `
\\cvevent{${sanitize(exp.role)}}{${sanitize(exp.company)}}{${sanitize(exp.duration)}}{ }
\\begin{itemize}
    ${exp.bullets.map(b => `\\item ${sanitize(b)}`).join("\n    ")}
\\end{itemize}
\\vspace{5px}
`).join("\n");

    // Split skills into tags
    const skillsTags = data.skills.map(skill => `\\cvtag{${sanitize(skill)}}`).join("\n");

    const educationSection = data.education.map(edu => `
\\cvevent{${sanitize(edu.degree)}}{${sanitize(edu.institution)}}{${sanitize(edu.year)}}{ }
`).join("\n");

    const projectsSection = data.projects.map(proj => `
\\cvevent{${sanitize(proj.name)}}{ }{ }{ }
\\begin{itemize}
    \\item ${sanitize(proj.description)}
    \\item Tech Stack: ${proj.techStack.map(t => sanitize(t)).join(", ")}
\\end{itemize}
\\vspace{5px}
`).join("\n");

    return `
\\documentclass[10pt,a4paper,ragged2e]{altacv}
\\geometry{left=1cm,right=9cm,marginparwidth=6.8cm,marginparsep=1.2cm,top=1.25cm,bottom=1.25cm}
\\ifxetexorluatex
  \\setmainfont{Carlito}
\\else
  \\usepackage[utf8]{inputenc}
  \\usepackage[T1]{fontenc}
  \\usepackage[default]{lato}
\\fi
\\definecolor{VividPurple}{HTML}{3E0097}
\\definecolor{SlateGrey}{HTML}{2E2E2E}
\\definecolor{LightGrey}{HTML}{37474F}
\\colorlet{heading}{VividPurple}
\\colorlet{accent}{VividPurple}
\\colorlet{emphasis}{SlateGrey}
\\colorlet{body}{LightGrey}
\\renewcommand{\\itemmarker}{{\\small\\textbullet}}
\\renewcommand{\\ratingmarker}{\\faCircle}

\\begin{document}
\\name{${sanitize(data.personalInfo.name)}}
\\tagline{${sanitize(data.summary.substring(0, 100))}...} 
\\personalinfo{
    \\email{${sanitize(data.personalInfo.email)}}
    \\phone{${sanitize(data.personalInfo.phone)}}
    ${data.personalInfo.links.map(l => `\\homepage{${sanitize(l)}}`).join("\n    ")}
}

\\begin{fullwidth}
\\makecvheader
\\end{fullwidth}

\\AtBeginEnvironment{itemize}{\\small}

%% Sidebar content
\\marginpar{
    \\cvsection{Skills}
    ${skillsTags}
    
    \\vspace{10px}
    
    \\cvsection{Education}
    ${educationSection}
    
    \\vspace{10px}
    
    \\cvsection{Projects}
    ${projectsSection}
}

%% Main content
\\cvsection{Experience}
${experienceSection}

\\end{document}
  `;
}

export function generateLatex(data: ResumeData, templateContent: string): string {
    // Simple string replacement - this will need to be robust
    // In a real implementation, we might use a proper templating engine like Handlebars
    // but for LaTeX, simple token replacement often works if tokens are unique.

    let content = templateContent;

    // Personal Info
    content = content.replace(/{{NAME}}/g, data.personalInfo.name);
    content = content.replace(/{{ROLE}}/g, "Software Engineer"); // TODO: Infer role?
    content = content.replace(/{{EMAIL}}/g, data.personalInfo.email);
    content = content.replace(/{{PHONE}}/g, data.personalInfo.phone);

    // TODO: Add more replacement logic for Sections (Loops are harder with simple replace)
    // We will likely implement a Loop handler or use a small templating loop function later.

    return content;
}
