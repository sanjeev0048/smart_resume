# Smart Resume Screening and Job Matching Platform
**Project Report**

---

## 1. Introduction
The Smart Resume Screening and Job Matching Platform is an intelligent web-based recruitment automation system designed to streamline hiring by automatically analyzing resumes and matching candidates with suitable job opportunities. The platform reduces manual screening effort, improves recruitment accuracy, saves time, minimizes hiring bias, and enables data-driven recruitment decisions.

## 2. Problem Statement
Traditional hiring processes require HR professionals to manually read and screen thousands of resumes for a single job posting. This manual process is time-consuming, prone to human error, and susceptible to unconscious bias. Additionally, candidates often struggle to identify which job openings best match their specific skill sets. There is a critical need for an automated system that can parse resumes, extract skills, and intelligently rank candidates against job requirements.

## 3. Objectives
* Automate the extraction of structured data (skills, experience, education) from unstructured resume files (PDF/DOCX).
* Empower HR managers to create job profiles with dynamic skill requirements.
* Develop a skill-matching algorithm to score and rank candidates based on their relevance to a job description.
* Provide an intuitive dashboard for recruiters to filter, shortlist, and export candidate data.
* Deliver targeted job recommendations to candidates based on their parsed skill profiles.

## 4. Literature Survey
Current Applicant Tracking Systems (ATS) rely heavily on exact keyword matching, which often overlooks highly qualified candidates who use synonymous terms. Advancements in Natural Language Processing (NLP) allow for semantic analysis, moving beyond simple keyword matching to understand the context and variations of skills. Integrating semantic NLP into recruitment platforms represents a significant leap forward in HR technology.

## 5. Proposed System
The proposed system enables a two-way matching ecosystem. Candidates upload their resumes, which are immediately parsed by an NLP engine to extract their core skills. HR managers post job requirements via an AI Job Modeler. The Matching Engine then calculates a "Match Score" for each candidate against the active jobs, ranking them in a Talent Hub for easy shortlisting and review.

## 6. System Architecture
```
[ Candidate UI ]
      |
      v
[ Resume Upload API ]
      |
      v
[ Resume Parser Engine (PDF/DOCX → Text) ]
      |
      v
[ NLP Skill Extractor ]
      |
      v
[ Job Requirement Analyzer ]
      |
      v
[ Skill Matching Engine (Java, React, Python, SQL, etc) ]
      |
      v
[ Scoring & Ranking Engine ]
      |
      v
[ Database ]
      |
      v
[ HR & Job Matching Dashboard ]
```

## 7. Module Description
### Candidate Module
* **Register / Login:** Secure authentication for job seekers.
* **Resume Upload:** Accepts PDF/DOCX files.
* **Skill Auto-detection:** Parses resume text to populate candidate profiles.
* **Job Recommendations:** Suggests roles based on Match Score.

### HR / Recruiter Module
* **Job Creation:** Interface to define required skills and experience.
* **Candidate Filtering & Match Matrix:** Views to assess ranked talent pools.
* **Shortlisting:** Functionality to move top candidates through the pipeline.
* **Export & Analytics:** CSV exports and visual charts of recruitment velocity and skill demands.

### AI Engine
* **Resume Parsing & NLP:** Text extraction and entity recognition.
* **Matching Algorithm:** Calculates overlap between required and candidate skills.

## 8. Database Design
The relational schema includes the following core entities:
* **Users:** `id`, `name`, `email`, `password`, `role`
* **Resumes:** `id`, `user_id`, `file_path`, `parsed_text`, `uploaded_at`
* **Skills:** `id`, `skill_name`, `category`
* **CandidateSkills:** `id`, `candidate_id`, `skill_id`, `confidence_score`
* **Jobs:** `id`, `title`, `company`, `required_skills`, `experience`
* **Applications:** `id`, `job_id`, `candidate_id`, `match_score`, `status`

## 9. API Design
* **Auth:** `POST /api/register`, `POST /api/login`
* **Resume:** `POST /api/upload-resume`, `GET /api/resumes`
* **NLP & Extraction:** `POST /api/parse-resume`, `POST /api/extract-skills`
* **Jobs:** `POST /api/create-job`, `GET /api/jobs`
* **Matching:** `POST /api/match-candidates`, `GET /api/shortlisted`

## 10. Technology Stack
* **Frontend:** React.js, Tailwind CSS, Recharts
* **Backend:** Node.js, Express.js
* **AI/NLP Engine:** Python, spaCy, TF-IDF / Custom Regex Keyword Extraction
* **Database:** PostgreSQL / MongoDB 
* **Storage:** Local Disk / AWS S3

## 11. Implementation
The frontend was developed using Vite and React, utilizing a component-based architecture for the Candidate Upload View, HR Dashboard, and Ranking Matrix. The backend was constructed using Express.js to handle RESTful API routes, integrating `multer` for multipart form data (resume uploads). The matching logic implements a percentage-based formula normalizing matched candidate skills against HR-defined required skills.

## 12. Results & Screenshots
* **Talent Hub:** Displays candidates dynamically ranked by the AI matching algorithm.
* **Analytics Dashboard:** Visualizes application velocity and matching distribution.
* **Upload View:** Successfully processes mock PDFs and returns extracted skill counts.
*(Screenshots to be attached in final document)*

## 13. Advantages
* **Efficiency:** Screens thousands of applications in seconds.
* **Unbiased Baseline:** Ranks strictly on extracted skills and experience rather than demographic data.
* **Scalable:** Cloud-ready architecture can handle high volumes of recruitment data.

## 14. Applications
* **Corporate HR Departments:** For high-volume enterprise technical hiring.
* **Recruiting Agencies:** To match their talent pool aggressively against client requisitions.
* **University Placement Cells:** To align graduating student skills with incoming corporate job descriptions.

## 15. Limitations
* Relies on standard resume formatting; highly complex graphical resumes may parse poorly.
* "Match Score" is primarily quantitative and does not assess soft skills or cultural fit.

## 16. Future Enhancements
* AI Personality Profiling based on semantic tone.
* Automated Interview Scheduling system integrated with Google Calendar.
* Video Resume semantic analysis and Voice-based screening.
* Deeper ATS (Applicant Tracking System) Integrations.

## 17. Conclusion
This platform successfully automates resume screening and job matching using NLP-based skill extraction and intelligent matching algorithms. By bridging the gap between candidate qualifications and HR requisitions, the system enables an efficient, unbiased, scalable, and data-driven recruitment lifecycle that is highly relevant to modern industry needs.
