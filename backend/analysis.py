"""
ResumeFit analysis engine.

Pure-Python analysis logic shared by the FastAPI app:
- skill extraction with a synonym dictionary
- TF-IDF + cosine similarity (scikit-learn)
- CGPA / percentage regex extraction and comparison
- education, project, keyword, quality and suggestion generation
"""
import re
from typing import Optional

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ---------------------------------------------------------------------------
# Skill dictionary (canonical name -> synonyms)
# ---------------------------------------------------------------------------
SKILL_DICTIONARY = {
    "Python": ["python", "python3"],
    "Java": ["java", "core java"],
    "C++": ["c++", "cpp"],
    "JavaScript": ["javascript", "js", "es6"],
    "TypeScript": ["typescript", "ts"],
    "SQL": ["sql", "structured query language"],
    "R": ["r programming", "r language"],
    "PHP": ["php"],
    "MATLAB": ["matlab"],
    "Bash": ["bash", "shell scripting"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "React": ["react", "reactjs", "react.js"],
    "Angular": ["angular", "angularjs"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "Express": ["express", "expressjs"],
    "Django": ["django"],
    "Flask": ["flask"],
    "FastAPI": ["fastapi", "fast api"],
    "REST API": ["rest api", "restful", "restful services", "rest api development", "api development"],
    "GraphQL": ["graphql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo"],
    "SQLite": ["sqlite"],
    "Redis": ["redis"],
    "Oracle DB": ["oracle"],
    "Git": ["git", "github", "gitlab", "version control"],
    "Docker": ["docker", "containerization"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Linux": ["linux", "ubuntu"],
    "Jupyter": ["jupyter"],
    "Postman": ["postman", "api testing"],
    "CI/CD": ["ci/cd", "cicd", "jenkins", "github actions", "continuous integration"],
    "Excel": ["excel", "ms excel", "spreadsheets"],
    "Power BI": ["power bi", "powerbi"],
    "Tableau": ["tableau"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Data Analysis": ["data analysis", "data analytics", "data visualization", "data cleaning"],
    "Matplotlib": ["matplotlib", "seaborn"],
    "Statistics": ["statistics", "statistical analysis", "probability"],
    "Machine Learning": ["machine learning", "scikit-learn", "sklearn"],
    "Deep Learning": ["deep learning", "tensorflow", "pytorch", "keras", "neural networks"],
    "NLP": ["nlp", "natural language processing"],
    "Computer Vision": ["computer vision", "opencv", "image processing"],
    "AI": ["artificial intelligence", "generative ai", "llm"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"],
    "GCP": ["gcp", "google cloud"],
    "Communication": ["communication skills", "communication"],
    "Teamwork": ["teamwork", "team collaboration"],
    "Problem Solving": ["problem solving", "problem-solving", "analytical thinking"],
    "Leadership": ["leadership", "led a team"],
}

STOPWORDS = set(
    """a an and are as at be by for from has have he her his i in is it its of on or our she that
    the their them they this to was we were will with you your should must can may also any all
    not but other which who whom than then""".split()
)

DEGREE_PATTERNS = [
    ("B.Tech", r"\bb\.?tech|bachelor of technology\b"),
    ("B.E.", r"\bb\.?e\.?\b|bachelor of engineering\b"),
    ("B.Sc.", r"\bb\.?sc\b|bachelor of science\b"),
    ("BCA", r"\bbca\b|bachelor of computer applications\b"),
    ("M.Tech", r"\bm\.?tech\b|master of technology\b"),
    ("M.Sc.", r"\bm\.?sc\b|master of science\b"),
    ("MCA", r"\bmca\b|master of computer applications\b"),
    ("MBA", r"\bmba\b|master of business administration\b"),
    ("M.E.", r"\bm\.?e\.?\b|master of engineering\b"),
    ("Diploma", r"\bdiploma\b"),
    ("PhD", r"\bph\.?d\b|doctorate\b"),
]

BRANCHES = [
    "Computer Science", "Information Technology", "Electronics", "Electrical", "Mechanical",
    "Civil", "Data Science", "Artificial Intelligence", "Machine Learning", "Chemical",
    "Instrumentation", "Telecommunications", "Software Engineering",
]

ROLE_KEYWORDS = [
    ("Data Analyst", r"data analyst|data analytics"),
    ("Data Scientist", r"data scientist|data science"),
    ("Machine Learning Engineer", r"machine learning engineer|ml engineer"),
    ("Software Developer", r"software (?:developer|engineer|programmer)"),
    ("Frontend Developer", r"front[-\s]?end"),
    ("Backend Developer", r"back[-\s]?end"),
    ("Full Stack Developer", r"full[-\s]?stack"),
    ("Web Developer", r"web developer"),
    ("Business Analyst", r"business analyst"),
    ("DevOps Engineer", r"devops"),
    ("Data Engineer", r"data engineer"),
    ("QA Engineer", r"\bqa\b|quality assurance|test engineer"),
]


def _skill_hit(text: str, phrase: str) -> bool:
    return re.search(rf"(^|[^a-z0-9+#.]){re.escape(phrase)}($|[^a-z0-9+#])", text, re.IGNORECASE) is not None


def extract_skills(text: str) -> dict:
    """Return {'found': set of canonical skills, 'exact': set of exactly-mentioned skills}."""
    found, exact = set(), set()
    for skill, synonyms in SKILL_DICTIONARY.items():
        for syn in synonyms:
            if _skill_hit(text, syn):
                found.add(skill)
                if syn == synonyms[0]:
                    exact.add(skill)
                break
    return {"found": found, "exact": exact}


def cosine_similarity_texts(text_a: str, text_b: str) -> float:
    """TF-IDF vectors for the two documents, then cosine similarity (scikit-learn)."""
    if not text_a.strip() or not text_b.strip():
        return 0.0
    vect = TfidfVectorizer(stop_words="english")
    tfidf = vect.fit_transform([text_a, text_b])
    return float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])


def extract_cgpa(text: str) -> Optional[dict]:
    lower = text.lower().replace("\n", " ")
    for pattern in [
        r"cgpa[:\s]*(?:of[:\s]*)?(\d\.\d{1,2})(?:\s*/\s*(\d{1,2})|out of (\d{1,2}))?",
        r"(\d\.\d{1,2})\s*/\s*(\d{1,2})\s*(?:cgpa|gpa)",
        r"(\d\.\d{1,2})\s*cgpa",
        r"cgpa[:\s]*(\d)\b(?!\.\d)",
    ]:
        m = re.search(pattern, lower)
        if m:
            value = float(m.group(1))
            scale = 10
            if value <= 10:
                return {"value": value, "type": "cgpa", "scale": scale}
    for pattern in [r"percentage[:\s]*(\d{1,3}(?:\.\d{1,2})?)\s*%?", r"(\d{1,3}(?:\.\d{1,2})?)\s*%", r"aggregate[:\s]*(\d{1,3}(?:\.\d{1,2})?)"]:
        m = re.search(pattern, lower)
        if m:
            value = float(m.group(1))
            if 30 <= value <= 100:
                return {"value": value, "type": "percentage", "scale": 100}
    return None


def extract_required_cgpa(jd: str) -> Optional[dict]:
    m = (
        re.search(r"(?:cgpa|gpa)[:\s]*(?:of[:\s]*)?(?:minimum[:\s]*)?(\d(?:\.\d)?)", jd, re.I)
        or re.search(r"minimum[:\s]+(?:of[:\s]*)?(\d(?:\.\d)?)\s*cgpa", jd, re.I)
        or re.search(r"(\d(?:\.\d)?)\s*/\s*10\s*(?:cgpa|gpa)", jd, re.I)
    )
    if m and 0 < float(m.group(1)) <= 10:
        return {"value": float(m.group(1)), "type": "cgpa"}
    m = (
        re.search(r"(\d{1,3})\s*%\s*(?:or above|minimum|aggregate)", jd, re.I)
        or re.search(r"(?:minimum|at least|above)\s*(\d{1,3})\s*%", jd, re.I)
        or re.search(r"(\d{1,3})\s*%", jd)
    )
    if m and 30 <= float(m.group(1)) <= 100:
        return {"value": float(m.group(1)), "type": "percentage"}
    return None


def extract_education(text: str) -> dict:
    degree = next((label for label, pat in DEGREE_PATTERNS if re.search(pat, text, re.I)), None)
    branch = next((b for b in BRANCHES if re.search(rf"\b{re.escape(b)}\b", text, re.I)), None)
    college = None
    m = re.search(r"[A-Z][A-Za-z&.\s]{2,50}(?:College|Institute|University)", text)
    if m:
        college = re.sub(r"\s+", " ", m.group(0)).strip()
    return {"degree": degree, "branch": branch, "college": college}


def extract_required_qualification(jd: str):
    found = [label for label, _ in DEGREE_PATTERNS if re.search(rf"\b{re.escape(label)}\b", jd, re.I)]
    found += [w for w in ["Bachelor", "Master"] if re.search(rf"\b{w}\b", jd, re.I)]
    return " / ".join(dict.fromkeys(found)) if found else None


def detect_job_role(jd: str):
    m = re.search(r"job\s*(?:title|role|position)\s*[:\-]\s*([A-Za-z&/\s]{3,50})", jd, re.I)
    if m:
        return m.group(1).strip()
    return next((role for role, pat in ROLE_KEYWORDS if re.search(pat, jd, re.I)), None)


def tokenize(text: str):
    return [t for t in re.sub(r"[^a-z0-9+#./\s-]", " ", text.lower()).split()
            if len(t) > 1 and t not in STOPWORDS]


def extract_projects(resume: str, jd: str):
    lines = resume.split("\n")
    project_lines, in_projects = [], False
    for line in lines:
        if re.match(r"^\s*(projects?|academic\s+projects?|key\s+projects?)\s*[:\-]?\s*$", line, re.I):
            in_projects = True
            continue
        if re.match(r"^\s*(education|experience|skills|certifications?|internships?|achievements?|courses?)\s*[:\-]?\s*$", line, re.I):
            in_projects = False
            continue
        if in_projects and len(line.strip()) > 10:
            project_lines.append(line.strip())
    if not project_lines:
        project_lines = [l.strip() for l in lines if re.search(r"\bproject\b", l, re.I) and 20 < len(l.strip()) < 400]

    jd_tokens = set(tokenize(jd))
    projects = []
    for line in project_lines[:8]:
        title = re.split(r"[.|,:](?=\s|$)", re.sub(r"^[-*\u2022\d.\s]+", "", re.sub(r"\(.*?\)", "", line)))[0].strip()[:80]
        if not title:
            continue
        tokens = tokenize(line)
        overlap = [t for t in tokens if t in jd_tokens]
        relevance = min(100, round(len(overlap) / max(6, len(tokens)) * 100))
        projects.append({"title": title, "relevanceScore": relevance, "matchedPoints": list(dict.fromkeys(overlap))[:8]})
    return projects[:6]


def extract_certifications(resume: str):
    certs, in_certs = [], False
    for line in resume.split("\n"):
        if re.match(r"^\s*certifications?\s*[:\-]?\s*$", line, re.I):
            in_certs = True
            continue
        if re.match(r"^\s*(education|experience|skills|projects?|internships?|achievements?)\s*[:\-]?\s*$", line, re.I):
            in_certs = False
            continue
        if in_certs and len(line.strip()) > 5:
            certs.append(line.strip()[:100])
    if not certs:
        certs = [l.strip() for l in resume.split("\n") if re.search(r"certificat", l, re.I) and len(l.strip()) < 120]
    return certs[:6]


def extract_experience(resume: str):
    internships, in_int = [], False
    for line in resume.split("\n"):
        if re.match(r"^\s*(internships?|work experience|professional experience|experience)\s*[:\-]?\s*$", line, re.I):
            in_int = True
            continue
        if re.match(r"^\s*(education|skills|projects?|certifications?|achievements?)\s*[:\-]?\s*$", line, re.I):
            in_int = False
            continue
        if in_int and len(line.strip()) > 8:
            internships.append(line.strip()[:120])
    mentions = len(re.findall(r"\binternship\b|\bintern\b|\bexperience\b", resume, re.I))
    return {"internships": internships[:5], "experienceMentions": mentions}


def analyze_quality(resume: str) -> dict:
    email = re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", resume) is not None
    phone = re.search(r"\+?\d[\d\s-]{8,14}\d", resume) is not None
    linkedin = "linkedin.com" in resume.lower()
    github = "github.com" in resume.lower()

    section_defs = [
        ("Education", r"\beducation\b"), ("Skills", r"\bskills?\b"), ("Projects", r"\bprojects?\b"),
        ("Experience / Internship", r"\b(experience|internship)\b"), ("Certifications", r"\bcertificat"),
        ("Achievements", r"\b(achievements?|awards?)\b"),
    ]
    sections = [{"name": n, "found": re.search(p, resume, re.I) is not None} for n, p in section_defs]

    word_count = len(resume.split())
    checks = [
        {"name": "Email address present", "passed": email, "detail": "Email found" if email else "No email address detected"},
        {"name": "Phone number present", "passed": phone, "detail": "Phone number found" if phone else "No phone number detected"},
        {"name": "Word count between 250 and 900", "passed": 250 <= word_count <= 900, "detail": f"{word_count} words detected"},
        {"name": "LinkedIn or GitHub link present", "passed": linkedin or github, "detail": "Professional profile link found" if (linkedin or github) else "No LinkedIn/GitHub link detected"},
        {"name": "Core sections present (Education, Skills, Projects)", "passed": all(s["found"] for s in sections[:3]), "detail": ", ".join(s["name"] for s in sections if s["found"]) or "No standard section headings found"},
    ]
    score = round(sum(1 for c in checks if c["passed"]) / len(checks) * 100)
    return {
        "contact": {"email": email, "phone": phone, "linkedin": linkedin, "github": github},
        "sections": sections, "checks": checks, "score": score, "wordCount": word_count,
        "scannedLikely": word_count < 40,
    }


def analyze_resume(resume_text: str, jd_text: str) -> dict:
    jd_sk, resume_sk = extract_skills(jd_text), extract_skills(resume_text)

    matched = []
    for skill in jd_sk["found"]:
        if skill in resume_sk["found"]:
            matched.append({"skill": skill, "exact": skill in jd_sk["exact"] and skill in resume_sk["exact"], "source": "both"})
    missing = sorted(jd_sk["found"] - resume_sk["found"])
    additional = sorted(resume_sk["found"] - jd_sk["found"])[:20]

    jd_tokens = tokenize(jd_text)
    freq = {}
    for t in jd_tokens:
        freq[t] = freq.get(t, 0) + 1
    top = [t for t, _ in sorted(freq.items(), key=lambda kv: -kv[1]) if len(t) > 3][:25]
    resume_lower = " " + resume_text.lower() + " "
    kw_found = [t for t in top if t in resume_lower]
    kw_missing = [t for t in top if t not in resume_lower][:12]

    similarity_pct = round(cosine_similarity_texts(resume_text, jd_text) * 100)

    edu, required_qual = extract_education(resume_text), extract_required_qualification(jd_text)
    required_cgpa, resume_cgpa = extract_required_cgpa(jd_text), extract_cgpa(resume_text)

    if not resume_cgpa:
        status, message = "not-found", "No CGPA or percentage was detected in the resume. Add your CGPA or percentage under Education."
    elif not required_cgpa:
        unit = "/10" if resume_cgpa["type"] == "cgpa" else "%"
        status, message = "not-specified", f"Detected {resume_cgpa['type']}: {resume_cgpa['value']}{unit}. The job description does not state a CGPA requirement, so no eligibility verdict is given."
    else:
        cand = resume_cgpa["value"] * 10 if resume_cgpa["type"] == "cgpa" else resume_cgpa["value"]
        req = required_cgpa["value"] * 10 if required_cgpa["type"] == "cgpa" else required_cgpa["value"]
        r_unit, c_unit = ("/10" if required_cgpa["type"] == "cgpa" else "%"), ("/10" if resume_cgpa["type"] == "cgpa" else "%")
        if cand >= req:
            status, message = "met", f"Requirement Met. Resume: {resume_cgpa['value']}{c_unit} vs Required: {required_cgpa['value']}{r_unit}."
        else:
            status, message = "not-met", f"Requirement Not Met. Resume: {resume_cgpa['value']}{c_unit} vs Required: {required_cgpa['value']}{r_unit}."

    edu_score = 0
    if edu["degree"] and required_qual:
        edu_score += 60 if any(edu["degree"].lower().replace(".", "") in r.lower() for r in required_qual.split(" / ")) else 20
    elif edu["degree"]:
        edu_score += 40
    edu_score += 20 if edu["branch"] else 0
    edu_score += 20 if resume_cgpa else 0
    if status == "not-met":
        edu_score = max(0, edu_score - 40)
    edu_score = min(100, edu_score)

    projects = extract_projects(resume_text, jd_text)
    avg_project = round(sum(p["relevanceScore"] for p in projects) / len(projects)) if projects else 0

    certifications = extract_certifications(resume_text)
    experience = extract_experience(resume_text)
    jd_mentions_exp = re.search(r"\b(internship|experience|fresher)\b", jd_text, re.I) is not None
    if not jd_mentions_exp:
        exp_note = "The job description does not mention experience or internship requirements."
    elif experience["experienceMentions"] > 0:
        exp_note = f"The resume mentions internships or experience {experience['experienceMentions']} time(s), which aligns with the JD's experience expectations."
    else:
        exp_note = "The job description mentions experience or internships, but the resume does not appear to list any."

    quality = analyze_quality(resume_text)

    skill_coverage = len(matched) / len(jd_sk["found"]) if jd_sk["found"] else 0
    breakdown = [
        {"label": "Required Skills", "weight": 40, "earned": round(skill_coverage * 40 * 10) / 10},
        {"label": "Resume-JD Text Similarity", "weight": 25, "earned": round(similarity_pct / 100 * 25 * 10) / 10},
        {"label": "Project Relevance", "weight": 15, "earned": round(avg_project / 100 * 15 * 10) / 10},
        {"label": "Education Match", "weight": 10, "earned": round(edu_score / 100 * 10 * 10) / 10},
        {"label": "Resume Completeness", "weight": 10, "earned": round(quality["score"] / 100 * 10 * 10) / 10},
    ]
    overall = int(min(100, max(0, round(sum(b["earned"] for b in breakdown)))))

    suggestions = []
    if missing:
        suggestions.append(f"Add or highlight these required skills from the JD that are missing from your resume: {', '.join(missing[:6])}. Only include them if you genuinely have relevant knowledge or projects.")
    if kw_missing:
        suggestions.append(f"The job description emphasizes these keywords that do not appear in your resume: {', '.join(kw_missing[:8])}. Weave the relevant ones naturally into your skills and project descriptions.")
    if not quality["contact"]["email"]:
        suggestions.append("Add a professional email address at the top of your resume.")
    if not quality["contact"]["phone"]:
        suggestions.append("Include a phone number so recruiters can reach you.")
    if not (quality["contact"]["linkedin"] or quality["contact"]["github"]):
        suggestions.append("Add a LinkedIn or GitHub profile link to strengthen your contact section.")
    missing_sections = [s["name"] for s in quality["sections"] if not s["found"]]
    if missing_sections:
        suggestions.append(f"Consider adding these standard sections that are missing: {', '.join(missing_sections)}.")
    if quality["wordCount"] < 250:
        suggestions.append(f"Your resume is quite short ({quality['wordCount']} words). Expand project descriptions with tools used, your role and measurable outcomes.")
    if quality["wordCount"] > 900:
        suggestions.append(f"Your resume is long ({quality['wordCount']} words). Trim it to one page by keeping only the most relevant details.")
    if not projects:
        suggestions.append("No projects were detected. Add 2-3 projects with technologies used and results achieved, ideally ones related to the target role.")
    elif avg_project < 35:
        suggestions.append("Your projects appear only weakly related to this job description. Emphasize technologies and outcomes that match the role.")
    if not resume_cgpa:
        suggestions.append("Add your CGPA or percentage under Education, since many employers screen on academic scores.")
    elif status == "not-met":
        suggestions.append("Your CGPA is below the JD requirement. Compensate by showcasing strong projects, internships and certifications.")
    if similarity_pct < 30:
        suggestions.append("Overall overlap between your resume and the JD is low. Tailor your summary, skills and bullet points using the JD wording for the areas you actually cover.")
    if not certifications:
        suggestions.append("Consider adding relevant certifications for this role if you have completed any courses.")
    if not suggestions:
        suggestions.append("Strong overall fit. Keep your resume tailored to each JD and quantify achievements wherever possible.")

    return {
        "overallScore": overall,
        "breakdown": breakdown,
        "textSimilarityPct": similarity_pct,
        "matchedSkills": matched,
        "missingSkills": missing,
        "additionalSkills": additional,
        "jdKeywordsFound": kw_found,
        "jdKeywordsMissing": kw_missing,
        "education": {
            **edu,
            "cgpa": resume_cgpa["value"] if resume_cgpa else None,
            "cgpaType": resume_cgpa["type"] if resume_cgpa else None,
            "cgpaScale": resume_cgpa["scale"] if resume_cgpa else None,
            "requiredQualification": required_qual,
            "requiredCgpa": required_cgpa["value"] if required_cgpa else None,
            "requiredCgpaType": required_cgpa["type"] if required_cgpa else None,
            "cgpaStatus": status,
            "cgpaMessage": message,
            "educationMatchScore": edu_score,
        },
        "projects": projects,
        "experience": {**experience, "relevanceNote": exp_note},
        "certifications": certifications,
        "quality": quality,
        "suggestions": suggestions[:10],
        "jobRole": detect_job_role(jd_text),
        "resumeChars": len(resume_text),
        "jdChars": len(jd_text),
        "analyzedAt": np.datetime64("now").astype(object).__str__()[:19] + "Z",
    }
