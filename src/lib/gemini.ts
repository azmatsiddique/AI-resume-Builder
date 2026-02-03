import { GoogleGenerativeAI } from "@google/generative-ai";

export async function analyzeResume(
  resumeText: string,
  jobDescription: string,
  apiKey: string
) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Simplified prompt for now - will be refined in later steps
  const prompt = `
    You are an expert Resume Strategist and Technical Recruiter with 15+ years of experience in the Tech industry.
    Your goal is to rewrite a candidate's resume to strictly align with a specific Job Description (JD) while maintaining honesty and professional standards.

    THE TASK:
    1. Analyze the [Resume Text] and [Job Description] below.
    2. Rewrite the specific sections to make them "ATS-Optimized" and "Impact-Driven".
    3. You MUST Output strictly valid JSON.

    GUIDELINES:
    - **Summary**: Create a powerful, 3-4 sentence narrative that bridges the candidate's past experience with the JD's requirements. Use keywords from the JD.
    - **Experience**:
        - Do NOT just summarize. Keep the specific projects and tasks.
        - rewrite bullets to follow the "Impact + Action + Metric" formula (e.g., "Reduced latency by 40% by implementing Redis caching...").
        - Prioritize technical skills mentioned in the JD.
        - If the resume lacks metrics, frame the experience around "Scope" and "Complexity".
    - **Skills**:
        - Extract *all* technical skills from the resume.
        - Reorder them to prioritize those found in the JD.
        - Group them logically if possible (Language, Frameworks, Tools) in the JSON array (flat list but ordered).
    - **Projects**:
        - Highlight projects that use the tech stack mentioned in the JD.

    INPUT DATA:
    ---
    [RESUME TEXT START]
    ${resumeText}
    [RESUME TEXT END]
    ---
    [JOB DESCRIPTION START]
    ${jobDescription}
    [JOB DESCRIPTION END]
    ---

    OUTPUT SCHEMA (JSON ONLY):
    {
      "personalInfo": { 
        "name": "Extract from resume", 
        "email": "Extract from resume", 
        "phone": "Extract from resume", 
        "links": ["Extract links (github, linkedin)"] 
      },
      "summary": "Tailored professional summary...",
      "experience": [
        { 
          "company": "Company Name", 
          "role": "Job Title", 
          "duration": "Dates", 
          "bullets": [
            "Impact-driven bullet point 1 (tailored)",
            "Impact-driven bullet point 2 (tailored)",
            "..."
          ] 
        }
      ],
      "education": [
        { "institution": "Uni Name", "degree": "Degree", "year": "Dates" }
      ],
      "skills": ["Skill 1", "Skill 2 (High priority)", "Skill 3"],
      "projects": [
         { "name": "Project Name", "description": "Brief description highlighting tech used", "techStack": ["Tech 1", "Tech 2"] }
      ]
    }
    `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    // Attempt to clean markdown code blocks if present
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse AI response. Please try again.");
  }
}
