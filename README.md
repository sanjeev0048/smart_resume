# 🧠 Smart Resume Screening and Job Matching Platform

⸻

## 🌐 Domain

**AI + HR Tech + Recruitment Automation + NLP Systems**

⸻

## 📚 Project Abstract

The Smart Resume Screening and Job Matching Platform is an intelligent web-based recruitment automation system designed to streamline hiring by automatically analyzing resumes and matching candidates with suitable job opportunities. The platform enables candidates to upload resumes, which are processed using NLP techniques to extract structured information such as skills, education, experience, and certifications.

HR managers and recruiters can create job profiles by defining required skills, qualifications, and experience criteria such as “Java + React + Spring Boot”, and the system automatically performs skill matching, relevance scoring, and intelligent ranking of candidates. At the same time, candidates receive job recommendations based on their skill profiles, enabling two-way matching between talent and job opportunities.

The platform reduces manual screening effort, improves recruitment accuracy, saves time, minimizes hiring bias, and enables data-driven recruitment decisions, transforming traditional hiring into an intelligent, scalable, and automated digital recruitment ecosystem.

⸻

## 🎯 Core Objective

Convert thousands of resumes into a small set of highly relevant job–candidate matches within seconds.

⸻

## 🧩 Core Functional Flow

Candidate Uploads Resume →
Resume Parsing →
Skill Extraction →
Job Requirement Analysis →
Skill Matching Algorithm →
Scoring Engine →
Ranking Engine →
HR Dashboard →
Job–Candidate Matching →
Final Shortlist

⸻

## 🏗 System Architecture

```text
[ Candidate UI ]
      |
      v
[ Resume Upload API ]
      |
      v
[ Resume Parser Engine ] (PDF/DOCX → Text)
      |
      v
[ NLP Skill Extractor ]
      |
      v
[ Job Requirement Analyzer ]
      |
      v
[ Skill Matching Engine ] (Java, React, Python, SQL, etc)
      |
      v
[ Scoring & Ranking Engine ]
      |
      v
[ Database ]
      |
      v
[ HR & Job Matching Dashboard ] (Search | Match | Rank | Shortlist | Recommend | Export)
```

⸻

## 🧠 Modules

### 👨‍🎓 Candidate Module
- Register / Login
- Resume Upload (PDF/DOCX)
- Profile creation
- Skill auto-detection
- Job recommendations
- Application tracking

### 👩‍💼 HR / Recruiter Module
- Job creation
- Skill requirement input
- Candidate filtering
- Matching system
- Ranking system
- Shortlisting
- Export candidate list
- Dashboard analytics

### 🤖 AI Engine
- Resume parsing
- NLP keyword extraction
- Skill normalization
- Job–candidate matching
- Matching score calculation
- Ranking logic
- Recommendation engine

⸻

## 🛠 Tech Stack

**🎨 Frontend**
- React.js
- Tailwind CSS
- Recharts (analytics)
- Axios / Fetch API

**⚙️ Backend**
- Node.js (Express)

**🧠 AI / NLP**
- Keyword mapping & extraction algorithms
- Matching logic

**🗄️ Database**
- SQLite (Relational SQL Database)

**📂 File Storage**
- Local server storage

⸻

## 📐 Database Schema

**Users**
- id
- name
- email
- password
- role (candidate/hr)

**Resumes**
- id
- user_id
- file_path
- parsed_text
- uploaded_at

**Skills**
- id
- skill_name
- category

**CandidateSkills**
- id
- candidate_id
- skill_id
- confidence_score

**Jobs**
- id
- title
- company
- required_skills
- experience_required
- created_by

**Applications**
- id
- job_id
- candidate_id
- match_score
- status (shortlisted/rejected/pending)

⸻

## 🔌 API Structure

**Auth**
- `POST /api/register`
- `POST /api/login`

**Resume**
- `POST /api/upload-resume`
- `GET /api/resumes`

**NLP Engine**
- `POST /api/parse-resume`
- `POST /api/extract-skills`

**Jobs**
- `POST /api/create-job`
- `GET /api/jobs`

**Matching**
- `POST /api/match-candidates`
- `GET /api/shortlisted`
- `GET /api/job-recommendations`

⸻

## 🧮 Matching Logic (Simple + Powerful)

**HR Required Skills:** `["Java", "React", "Spring Boot"]`

**Candidate Skills:** `["Java", "React", "SQL", "Docker"]`

**Match Score Formula:**
`Match Score = (Matched Skills / Required Skills) * 100`  
`Match Score = (2 / 3) * 100 = 66.6%`

**Ranking is based on:**
- Skill match percentage
- Experience level
- Certifications
- Education background
- Project relevance

⸻

## 🎛 HR Dashboard Features
- 🔍 Filter by skill
- 📊 Matching & ranking system
- 🧾 Resume preview
- ⭐ Shortlist button
- 📤 Export to Excel/CSV
- 📈 Analytics view
- 🔄 Re-ranking system
- 🤝 Job–candidate matching view

⸻

## 🚀 Future Enhancements
- AI interview bot
- Auto job recommendation engine
- Video resume analysis
- Voice-based screening
- LinkedIn integration
- AI personality profiling
- HR chatbot
- Interview scheduling system
- ATS integration
- AI hiring assistant

⸻

## 🎓 Academic Value
✔ AI  
✔ NLP  
✔ HR Tech  
✔ Recruitment Automation  
✔ Decision Systems  
✔ Data Processing  
✔ Enterprise Application  
✔ Industry relevance  

⸻

## 🏆 Final Line (Viva Ready)
This platform automates resume screening and job matching using NLP-based skill extraction and intelligent matching algorithms to enable efficient, unbiased, scalable, and data-driven recruitment.
