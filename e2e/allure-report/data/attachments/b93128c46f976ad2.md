# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-auth.spec.ts >> Module 2: Authentication & Account Management >> [AUTH-001] Register a new user with valid details
- Location: tests\01-auth.spec.ts:5:3

# Error details

```
Error: locator.fill: Error: strict mode violation: getByPlaceholder('••••••••') resolved to 2 elements:
    1) <input value="" required="" type="password" id="loginPassword" placeholder="••••••••" class="w-full pl-10 pr-11 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-100 dark:bg-zinc-800 focus:bg-zinc-100 dark:bg-zinc-800/95 border border-slate-700/80 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 rounded-xl text-sm text-[#18181B] dark:text-white placeholder-slate-500 transition-all outline-none"/> aka getByRole('textbox', { name: 'Password' })
    2) <input value="" required="" type="password" placeholder="••••••••" class="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-teal-500"/> aka getByRole('textbox', { name: '••••••••' })

Call log:
  - waiting for getByPlaceholder('••••••••')

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - navigation [ref=e3]:
      - generic [ref=e5]:
        - link "LearnSphere LMS Academic Cloud System" [ref=e6] [cursor=pointer]:
          - /url: /
          - generic [ref=e11]:
            - generic [ref=e12]:
              - generic [ref=e13]: LearnSphere
              - generic [ref=e14]: LMS
            - paragraph [ref=e15]: Academic Cloud System
        - generic [ref=e16]:
          - button "Features" [ref=e17] [cursor=pointer]
          - button "Role Portals" [ref=e18] [cursor=pointer]
          - button "Courses" [ref=e19] [cursor=pointer]
          - button "Pricing" [ref=e20] [cursor=pointer]
          - button "Performance" [ref=e21] [cursor=pointer]
          - button "FAQ" [ref=e22] [cursor=pointer]
        - generic [ref=e23]:
          - button "Register Academy & Start Class" [ref=e24] [cursor=pointer]
          - button "Log In" [ref=e26] [cursor=pointer]
    - main [ref=e33]:
      - generic [ref=e36]:
        - generic [ref=e37]:
          - generic [ref=e38]: Academic Cloud LMS
          - heading "Campus operations and virtual classrooms, unified." [level=1] [ref=e41]
          - paragraph [ref=e42]: Connect students, instructors, and academic leadership in one workspace. Launch a class in under a minute with automated GPA ledgers, WebRTC lecture rooms, and token-verified enrollment.
          - generic [ref=e43]:
            - generic [ref=e44]:
              - generic [ref=e45]: Automated Grading
              - generic [ref=e49]: Instant GPA Calculation
            - generic [ref=e50]:
              - generic [ref=e51]: WebRTC Jitsi
              - generic [ref=e56]: 1-Click Lecture Rooms
            - generic [ref=e57]:
              - generic [ref=e58]: Token Security
              - generic [ref=e64]: Rate-Limited Join Links
          - generic [ref=e65]:
            - button "Register Academy & Start Class" [ref=e66] [cursor=pointer]
            - button "Log In to Workspace" [ref=e70] [cursor=pointer]
          - generic [ref=e72]:
            - generic [ref=e73]:
              - generic [ref=e74]: DK
              - generic [ref=e75]: AS
              - generic [ref=e76]: KS
            - generic [ref=e77]:
              - text: Trusted by
              - strong [ref=e78]: 25,000+ scholars
              - text: "& faculty across 24 departments."
        - generic [ref=e80]:
          - generic [ref=e81]:
            - generic [ref=e82]: INSTITUTIONAL ACCESS
            - generic [ref=e87]: Server Online
          - generic [ref=e90]:
            - heading "Sign In to Portal" [level=2] [ref=e91]
            - paragraph [ref=e93]: Unified auto-detection for Students, Faculty & Administrators.
          - generic [ref=e95]:
            - generic [ref=e96]:
              - generic [ref=e97]: Institutional Email
              - textbox "Institutional Email" [ref=e99]:
                - /placeholder: name@learnsphere.com
            - generic [ref=e100]:
              - generic [ref=e101]:
                - generic [ref=e102]: Password
                - button "Forgot Password?" [ref=e103]
              - generic [ref=e104]:
                - textbox "Password" [ref=e105]:
                  - /placeholder: ••••••••
                - button "Show password" [ref=e106] [cursor=pointer]
            - button "Access Dashboard" [ref=e110] [cursor=pointer]
          - generic [ref=e114]:
            - generic [ref=e115]: 256-Bit TLS Encrypted
            - generic [ref=e119]: Campus Support
      - generic [ref=e124]:
        - generic [ref=e125]:
          - generic [ref=e126]: Tailored Experiences
          - heading "One Unified Campus. Three Dedicated Workspaces." [level=2] [ref=e129]
          - paragraph [ref=e130]: LearnSphere provides purpose-built interfaces designed specifically for students, professors, and academic administrators.
        - generic [ref=e132]:
          - button "Student Hub" [ref=e133] [cursor=pointer]
          - button "Faculty Studio" [ref=e138] [cursor=pointer]
          - button "Admin Console" [ref=e145] [cursor=pointer]
        - generic [ref=e150]:
          - generic [ref=e151]:
            - generic [ref=e152]: Academic Excellence Engine
            - heading "Effortless Learning, Real-Time Progress & Instant Collaboration" [level=3] [ref=e156]
            - paragraph [ref=e157]: Students access an intuitive hub showing their complete academic standing, live lecture links via Jitsi, instant quiz results, and digital assignment submission dropboxes.
            - generic [ref=e158]:
              - generic [ref=e159]: Real-time GPA calculator and dynamic course transcripts
              - generic [ref=e164]: 1-Click Join encrypted virtual lecture rooms without installations
              - generic [ref=e169]: Transparent attendance percentage tracker & eligibility alerts
            - button "Log In to Student Hub" [ref=e175] [cursor=pointer]
          - generic [ref=e179]:
            - generic [ref=e180]:
              - generic [ref=e181]:
                - generic [ref=e182]: KS
                - generic [ref=e183]:
                  - generic [ref=e184]: Khalid Student
                  - generic [ref=e185]: khalid456@student.lms.edu
              - generic [ref=e186]: "GPA: 3.89 / 4.00"
            - generic [ref=e187]:
              - generic [ref=e188]:
                - generic [ref=e189]:
                  - generic [ref=e190]: CS-401 Distributed Systems
                  - generic [ref=e191]: 94% Attn
                - paragraph [ref=e192]: Dr. Smith • Mon/Wed 10:00 AM
                - generic [ref=e193]:
                  - generic [ref=e194]: "Grade: A"
                  - generic [ref=e195]: Live Room Open
              - generic [ref=e199]:
                - generic [ref=e200]:
                  - generic [ref=e201]: AI-302 Deep Learning
                  - generic [ref=e202]: 91% Attn
                - paragraph [ref=e203]: Prof. Elena • Tue/Thu 02:00 PM
                - generic [ref=e204]:
                  - generic [ref=e205]: "Grade: A-"
                  - generic [ref=e206]: Quiz in 2h
            - generic [ref=e210]:
              - generic [ref=e211]: "Next Assignment: Microservice Architecture Diagram due Friday"
              - generic [ref=e216] [cursor=pointer]: Submit →
      - generic [ref=e218]:
        - generic [ref=e219]:
          - generic [ref=e220]: Cutting-Edge Architecture
          - heading "Engineered for Academic Precision & Speed" [level=2] [ref=e224]
          - paragraph [ref=e225]: Every component is crafted to eliminate operational overhead and empower instructors to focus on world-class teaching.
        - generic [ref=e226]:
          - generic [ref=e228]:
            - generic [ref=e229]: Real-Time WebRTC
            - heading "Integrated Virtual Classrooms" [level=3] [ref=e236]
            - paragraph [ref=e237]: Native Jitsi-powered encrypted video meeting halls. Conduct interactive lectures, screen sharing, and group breakout rooms with zero plugin downloads or external licenses.
          - generic [ref=e239]:
            - generic [ref=e240]: Zero-Latency Ledger
            - heading "Automated GPA & Gradebook" [level=3] [ref=e245]
            - paragraph [ref=e246]: Real-time weighted score calculation across assignments, quizzes, midterms, and final exams. Auto-generates academic transcripts with 4.00-scale GPA instantly.
          - generic [ref=e248]:
            - generic [ref=e249]: Assessment Engine
            - heading "Interactive Timed Quizzes" [level=3] [ref=e257]
            - paragraph [ref=e258]: Dynamic questionnaire builder with randomized questions, automatic timer enforcement, and instantaneous marks evaluation upon submission.
          - generic [ref=e260]:
            - generic [ref=e261]: Campus Governance
            - heading "Smart Attendance Tracking" [level=3] [ref=e268]
            - paragraph [ref=e269]: 1-Click daily lesson roll call with automatic student percentage computation and exam eligibility alerts when falling below university thresholds.
          - generic [ref=e271]:
            - generic [ref=e272]: PostgreSQL Cloud
            - heading "High-Availability Supabase Core" [level=3] [ref=e280]
            - paragraph [ref=e281]: Enterprise-grade cloud persistence with sub-50ms query responses, strict Row-Level Security, automated backups, and complete relational integrity.
          - generic [ref=e283]:
            - generic [ref=e284]: Automated Dispatch
            - heading "Instant Credential Provisioning" [level=3] [ref=e292]
            - paragraph [ref=e293]: Integrated Nodemailer and Handlebars templates automatically dispatch encrypted institutional logins and self-service password resets directly to personal inboxes.
      - generic [ref=e295]:
        - generic [ref=e296]:
          - generic [ref=e297]:
            - generic [ref=e298]: Academic Curriculum
            - heading "Explore Active Academic Programs" [level=2] [ref=e301]
            - paragraph [ref=e302]: Interactive course rooms configured for live virtual lectures, timed quizzes, and automatic syllabus tracking.
          - button "Sign In to Enroll" [ref=e304] [cursor=pointer]
        - generic [ref=e308]:
          - generic [ref=e309]:
            - generic [ref=e310]:
              - generic [ref=e311]:
                - generic [ref=e312]: CS-401
                - generic [ref=e313]: "4.9"
              - heading "Distributed Systems & Cloud Architecture" [level=3] [ref=e317]
              - paragraph [ref=e318]: Dr. Alexander Smith
              - generic [ref=e319]:
                - generic [ref=e320]: 4.0 Credits
                - generic [ref=e324]: 142 Scholars
              - generic [ref=e330]:
                - generic [ref=e331]: Raft Consensus
                - generic [ref=e335]: Microservices
                - generic [ref=e339]: Event-Driven Queues
            - button "Request Enrollment" [ref=e343] [cursor=pointer]
          - generic [ref=e347]:
            - generic [ref=e348]:
              - generic [ref=e349]:
                - generic [ref=e350]: AI-302
                - generic [ref=e351]: "4.8"
              - heading "Deep Learning & Neural Networks" [level=3] [ref=e355]
              - paragraph [ref=e356]: Prof. Elena Rostova
              - generic [ref=e357]:
                - generic [ref=e358]: 4.0 Credits
                - generic [ref=e362]: 198 Scholars
              - generic [ref=e368]:
                - generic [ref=e369]: Transformers
                - generic [ref=e373]: PyTorch
                - generic [ref=e377]: Computer Vision
            - button "Request Enrollment" [ref=e381] [cursor=pointer]
          - generic [ref=e385]:
            - generic [ref=e386]:
              - generic [ref=e387]:
                - generic [ref=e388]: SEC-501
                - generic [ref=e389]: "5.0"
              - heading "Cybersecurity & Cryptographic Protocols" [level=3] [ref=e393]
              - paragraph [ref=e394]: Dr. Marcus Vance
              - generic [ref=e395]:
                - generic [ref=e396]: 3.5 Credits
                - generic [ref=e400]: 115 Scholars
              - generic [ref=e406]:
                - generic [ref=e407]: Zero-Knowledge Proofs
                - generic [ref=e411]: TLS 1.3
                - generic [ref=e415]: Threat Modeling
            - button "Request Enrollment" [ref=e419] [cursor=pointer]
          - generic [ref=e423]:
            - generic [ref=e424]:
              - generic [ref=e425]:
                - generic [ref=e426]: SWE-204
                - generic [ref=e427]: "4.9"
              - heading "Modern Full-Stack Web Architectures" [level=3] [ref=e431]
              - paragraph [ref=e432]: Prof. Sarah Jenkins
              - generic [ref=e433]:
                - generic [ref=e434]: 3.0 Credits
                - generic [ref=e438]: 230 Scholars
              - generic [ref=e444]:
                - generic [ref=e445]: Next.js SSR
                - generic [ref=e449]: PostgreSQL
                - generic [ref=e453]: Tailwind CSS
            - button "Request Enrollment" [ref=e457] [cursor=pointer]
      - generic [ref=e462]:
        - generic [ref=e463]:
          - generic [ref=e464]: Affordable Academic Pricing in PKR
          - heading "Built for Tutors, Tuition Centers & Academies" [level=2] [ref=e468]
          - paragraph [ref=e469]: Choose your academy capacity. All core features (WebRTC Live Classes, Quizzes, Grading & Attendance) are 100% unlocked across every plan.
          - generic [ref=e470]:
            - button "Monthly Billing" [ref=e471] [cursor=pointer]
            - button "Annual Billing Save 25%" [ref=e472] [cursor=pointer]:
              - generic [ref=e473]: Annual Billing
              - generic [ref=e474]: Save 25%
        - generic [ref=e475]:
          - generic [ref=e476]:
            - generic [ref=e477]:
              - generic [ref=e478]:
                - generic [ref=e479]: Solo Tutor & Friends
                - generic [ref=e480]: Starter
              - heading "Free Plan" [level=3] [ref=e481]
              - paragraph [ref=e482]: Perfect for independent tutors getting started or small friend study pods.
              - generic [ref=e483]:
                - generic [ref=e484]: Rs. 0
                - generic [ref=e485]: / forever free
              - generic [ref=e486]:
                - generic [ref=e487]:
                  - generic [ref=e488]: Student Capacity
                  - generic [ref=e494]: Up to 10 Students
                - generic [ref=e495]:
                  - generic [ref=e496]: Tutor Seats
                  - generic [ref=e500]: 1 Teacher Seat
                - generic [ref=e501]:
                  - generic [ref=e502]: Active Batches
                  - generic [ref=e507]: 1 Course / Batch
              - generic [ref=e508]:
                - paragraph [ref=e509]: "All Core Features Unlocked:"
                - generic [ref=e510]: Interactive WebRTC Virtual Lecture Hall
                - generic [ref=e514]: Timed Online Quizzes & Instant Scoring
                - generic [ref=e518]: Automated GPA Ledger & Attendance
            - button "Get Started Free" [ref=e523] [cursor=pointer]
          - generic [ref=e524]:
            - generic [ref=e525]: Most Popular for Tuition Centers
            - generic [ref=e526]:
              - generic [ref=e527]:
                - generic [ref=e528]: Coaching Centers
                - generic [ref=e529]: Standard Center
              - heading "Tuition Center" [level=3] [ref=e530]
              - paragraph [ref=e531]: Ideal for established tuition teachers and coaching institutes running multiple batches.
              - generic [ref=e532]:
                - generic [ref=e533]: Rs. 1,999
                - generic [ref=e534]: / month
              - generic [ref=e535]:
                - generic [ref=e536]:
                  - generic [ref=e537]: Student Capacity
                  - generic [ref=e543]: Up to 50 Students
                - generic [ref=e544]:
                  - generic [ref=e545]: Tutor Seats
                  - generic [ref=e549]: 5 Teacher Seats
                - generic [ref=e550]:
                  - generic [ref=e551]: Active Batches
                  - generic [ref=e556]: 5 Courses / Batches
              - generic [ref=e557]:
                - paragraph [ref=e558]: "Everything in Starter plus:"
                - generic [ref=e559]: Unlimited Live WebRTC Lecture Hours
                - generic [ref=e563]: Parent Email Notifications (SMTP)
                - generic [ref=e567]: Export Performance Sheets & CSVs
            - button "Choose Tuition Plan (Bank / Raast)" [ref=e572] [cursor=pointer]
          - generic [ref=e573]:
            - generic [ref=e574]:
              - generic [ref=e575]:
                - generic [ref=e576]: Large Coaching Academies
                - generic [ref=e577]: Academy Scale
              - heading "Academy Pro" [level=3] [ref=e578]
              - paragraph [ref=e579]: For larger multi-teacher tuition centers managing multiple classes and cohorts.
              - generic [ref=e580]:
                - generic [ref=e581]: Rs. 4,499
                - generic [ref=e582]: / month
              - generic [ref=e583]:
                - generic [ref=e584]:
                  - generic [ref=e585]: Student Capacity
                  - generic [ref=e591]: UNLIMITED Students
                - generic [ref=e592]:
                  - generic [ref=e593]: Tutor Seats
                  - generic [ref=e597]: UNLIMITED Tutors
                - generic [ref=e598]:
                  - generic [ref=e599]: Active Batches
                  - generic [ref=e604]: Unlimited Courses
              - generic [ref=e605]:
                - paragraph [ref=e606]: "Everything in Tuition Center plus:"
                - generic [ref=e607]: Multi-Faculty Administration Dashboard
                - generic [ref=e611]: 1-Click Bulk Student Enroller Engine
                - generic [ref=e615]: Priority WhatsApp / Email Support
            - button "Choose Academy Plan (Bank / Raast)" [ref=e620] [cursor=pointer]
        - generic [ref=e622]:
          - generic [ref=e623]:
            - generic [ref=e624]: Custom Deployment & White-Label
            - heading "Want Your Own Logo, Name & Separate Dedicated Cloud?" [level=3] [ref=e629]
            - paragraph [ref=e630]:
              - text: We will deploy a 100% private, customized version of LearnSphere exclusively for your institute (e.g. displaying "Apex Coaching Center" on your own custom domain like
              - code [ref=e631]: lms.youracademy.com
              - text: ) with dedicated database infrastructure.
            - generic [ref=e632]:
              - generic [ref=e633]: Custom Academy Logo & Colors
              - generic [ref=e636]: Custom Domain / Subdomain
              - generic [ref=e639]: Isolated Supabase PostgreSQL Cloud
          - generic [ref=e642]:
            - link "Email for Custom Deployment" [ref=e643] [cursor=pointer]:
              - /url: mailto:kradtech4@gmail.com?subject=Custom%20Deployment%20Inquiry%20-%20LearnSphere%20LMS&body=Hello%20KRAD%20TECH%20Team%2C%0A%0AWe%20are%20interested%20in%20a%20dedicated%20custom-branded%20deployment%20of%20LearnSphere%20LMS%20for%20our%20academy.%0A%0AOrganization%20%2F%20Tuition%20Name%3A%20%0AEstimated%20Number%20of%20Students%3A%20%0AContact%20Person%20Name%3A%20%0APhone%20%2F%20WhatsApp%3A%20%0A
            - generic [ref=e650]:
              - text: "Direct inquiry:"
              - strong [ref=e651]: kradtech4@gmail.com
        - generic [ref=e653]:
          - generic [ref=e655]:
            - text: Engineered & Supported by
            - strong [ref=e656]: KRAD TECH
          - generic [ref=e657]: •
          - link "kradtech4@gmail.com" [ref=e658] [cursor=pointer]:
            - /url: mailto:kradtech4@gmail.com
      - generic [ref=e660]:
        - generic [ref=e661]:
          - generic [ref=e662]:
            - generic [ref=e663]: Active Scholars
            - generic [ref=e670]: 25,480+
            - generic [ref=e671]: +18% this semester
          - generic [ref=e673]:
            - generic [ref=e674]: Accredited Faculty
            - generic [ref=e679]: 1,240+
            - generic [ref=e680]: Across 24 Departments
          - generic [ref=e682]:
            - generic [ref=e683]: Platform Reliability
            - generic [ref=e688]: 99.98%
            - generic [ref=e689]: Cloud SLA Guaranteed
          - generic [ref=e691]:
            - generic [ref=e692]: Global Query Speed
            - generic [ref=e696]: < 35ms
            - generic [ref=e697]: PostgreSQL edge-cached
        - generic [ref=e699]:
          - heading "Trusted by Leaders in Higher Education" [level=2] [ref=e700]
          - paragraph [ref=e701]: Discover how students, professors, and systems architects experience LearnSphere daily.
        - generic [ref=e702]:
          - generic [ref=e703]:
            - paragraph [ref=e716]: “LearnSphere eliminated hours of spreadsheet grading. The automated GPA ledger calculates weights seamlessly, and students receive real-time clarity on their marks.”
            - generic [ref=e717]:
              - generic [ref=e718]: AS
              - generic [ref=e719]:
                - heading "Dr. Alexander Smith" [level=4] [ref=e720]
                - paragraph [ref=e721]: Department Chair of Computer Science
          - generic [ref=e722]:
            - paragraph [ref=e735]: “The integrated Jitsi lecture halls and instant quiz submissions make distance learning feel smoother than in-person classes. Everything is in one portal.”
            - generic [ref=e736]:
              - generic [ref=e737]: AM
              - generic [ref=e738]:
                - heading "Ayesha Malik" [level=4] [ref=e739]
                - paragraph [ref=e740]: Senior Software Engineering Student
          - generic [ref=e741]:
            - paragraph [ref=e754]: “Automated credentialing with SMTP notifications saved our IT team hundreds of hours during semester registration. The Supabase integration is rock-solid.”
            - generic [ref=e755]:
              - generic [ref=e756]: DK
              - generic [ref=e757]:
                - heading "Daniyal Khan" [level=4] [ref=e758]
                - paragraph [ref=e759]: Lead Campus Systems Architect
      - generic [ref=e761]:
        - generic [ref=e762]:
          - generic [ref=e763]: Clear Answers
          - heading "Frequently Asked Questions" [level=2] [ref=e767]
          - paragraph [ref=e768]: Everything you need to know about accessing and managing your LearnSphere account.
        - generic [ref=e769]:
          - generic [ref=e770]:
            - button "How does the Unified Automatic Role Detection Login work?" [ref=e771] [cursor=pointer]
            - generic [ref=e775]: You no longer need to remember or manually select a role. Our backend parses your institutional email pattern (@student.lms.edu for students, @lms.edu for faculty, and admin accounts) or cross-references the secure PostgreSQL database, routing you automatically to your designated role dashboard.
          - button "How do students and faculty receive their initial credentials?" [ref=e777] [cursor=pointer]
          - button "What if I forget my password or cannot access my account?" [ref=e782] [cursor=pointer]
          - button "Do virtual lectures require installing third-party software like Zoom?" [ref=e787] [cursor=pointer]
          - button "How are grades, midterms, and cumulative GPAs calculated?" [ref=e792] [cursor=pointer]
      - generic [ref=e798]:
        - heading "Step into the Next Generation of Campus Learning" [level=2] [ref=e799]
        - paragraph [ref=e800]: Join thousands of students and faculty members who have upgraded their academic workflow with LearnSphere.
        - button "Start Free • Create Your Class" [ref=e802] [cursor=pointer]
        - generic [ref=e806]:
          - generic [ref=e807]: Instant Automatic Role Detection
          - generic [ref=e811]: Self-Service Password Reset
    - generic [ref=e816]:
      - button [ref=e817] [cursor=pointer]
      - generic [ref=e826]:
        - generic [ref=e827]:
          - heading "Register Academy & Start Class" [level=3] [ref=e828]
          - generic [ref=e829]: Free Starter
        - paragraph [ref=e830]: Set up your tuition center with your personal login & first course
      - generic [ref=e831]:
        - generic [ref=e832]:
          - generic [ref=e833]:
            - generic [ref=e834]: Academy / Tuition Name
            - textbox "e.g. Apex Tuition Center" [ref=e840]: QA Horizon Academy
          - generic [ref=e841]:
            - generic [ref=e842]: Admin Full Name *
            - textbox "e.g. Muhammad Daniyal" [ref=e847]: QA Founder
        - generic [ref=e848]:
          - generic [ref=e849]:
            - generic [ref=e850]: Admin Login Email *
            - textbox "admin@academy.edu.pk" [active] [ref=e855]: auth001.1796808730052.1884@qa-academy.test
          - generic [ref=e856]:
            - generic [ref=e857]: Admin Password *
            - textbox "••••••••" [ref=e862]
        - generic [ref=e863]:
          - generic [ref=e864]: First Class / Course Name * (Free text)
          - textbox "e.g. Matric Mathematics Batch 2026 or MDCAT Physics" [ref=e868]
        - generic [ref=e869]:
          - generic [ref=e870]: Includes 1 Teacher, 10 Students & WebRTC Virtual Hall.
          - generic [ref=e871]: Rs. 0 / Free
        - button "Create Account & Launch Workspace" [ref=e873] [cursor=pointer]
    - contentinfo [ref=e877]:
      - generic [ref=e878]:
        - generic [ref=e879]:
          - generic [ref=e880]:
            - generic [ref=e881]:
              - generic [ref=e886]: LearnSphere
              - generic [ref=e887]: Enterprise LMS
            - paragraph [ref=e888]: The next-generation academic cloud platform connecting students, faculty, and administrative leadership in real time with high-availability PostgreSQL infrastructure.
            - generic [ref=e889]: All Systems Operational • Supabase PostgreSQL Cloud Connected
          - generic [ref=e892]:
            - heading "Access Portals" [level=4] [ref=e893]
            - list [ref=e894]:
              - listitem [ref=e895]:
                - link "Unified Sign In" [ref=e896] [cursor=pointer]:
                  - /url: /login
              - listitem [ref=e897]:
                - link "Student Learning Hub" [ref=e898] [cursor=pointer]:
                  - /url: /student/landing
              - listitem [ref=e899]:
                - link "Faculty Grading Studio" [ref=e900] [cursor=pointer]:
                  - /url: /teacher/dashboard
              - listitem [ref=e901]:
                - link "Administrator Console" [ref=e902] [cursor=pointer]:
                  - /url: /admin/dashboard
          - generic [ref=e903]:
            - heading "Governance & Support" [level=4] [ref=e904]
            - list [ref=e905]:
              - listitem [ref=e906]:
                - generic [ref=e910]: 256-Bit TLS Encryption
              - listitem [ref=e911]: Automated SMTP Reset
              - listitem [ref=e912]: WebRTC Jitsi Telepresence
              - listitem [ref=e913]:
                - generic [ref=e914]: Official Inquiries & Support
                - link "kradtech4@gmail.com" [ref=e915] [cursor=pointer]:
                  - /url: mailto:kradtech4@gmail.com
        - generic [ref=e917]:
          - generic [ref=e918]:
            - generic [ref=e919]: © 2026 LearnSphere LMS. All rights reserved.
            - generic [ref=e920]: •
            - generic [ref=e921]:
              - text: A Product of
              - strong [ref=e922]: KRAD TECH
          - generic [ref=e923]:
            - 'link "Contact Support: kradtech4@gmail.com" [ref=e924] [cursor=pointer]':
              - /url: mailto:kradtech4@gmail.com
            - button "Back to Top" [ref=e925] [cursor=pointer]
  - alert [ref=e929]
```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | import { BACKEND_URL, LoginPage, apiPost, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";
  3   | 
  4   | test.describe("Module 2: Authentication & Account Management", () => {
  5   |   test("[AUTH-001] Register a new user with valid details", async ({ page }) => {
  6   |     const email = uniqueEmail("auth001");
  7   |     await test.step("Open landing page and launch Quick Start Class modal", async () => {
  8   |       await page.goto("/");
  9   |       await page.getByRole("button", { name: /Register Academy & Start Class/i }).first().click();
  10  |     });
  11  | 
  12  |     await test.step("Fill academy signup details and submit", async () => {
  13  |       await page.getByPlaceholder("e.g. Apex Tuition Center").fill("QA Horizon Academy");
  14  |       await page.getByPlaceholder("e.g. Muhammad Daniyal").fill("QA Founder");
  15  |       await page.getByPlaceholder("admin@academy.edu.pk").fill(email);
> 16  |       await page.getByPlaceholder("••••••••").fill("StrongPass123!");
      |                                               ^ Error: locator.fill: Error: strict mode violation: getByPlaceholder('••••••••') resolved to 2 elements:
  17  |       await page.getByPlaceholder(/Matric Mathematics/i).fill("Physics O-Level");
  18  |       await page.getByRole("button", { name: /Create Account & Launch Workspace/i }).click();
  19  |     });
  20  | 
  21  |     await test.step("Verify account and workspace created", async () => {
  22  |       await page.waitForTimeout(1500);
  23  |       const loginRes = await page.request.post(`${BACKEND_URL}/api/admin/login`, {
  24  |         data: { email, password: "StrongPass123!" },
  25  |       });
  26  |       expect(loginRes.status()).toBe(200);
  27  |       const body = await loginRes.json();
  28  |       expect(body.success).toBe(true);
  29  |     });
  30  |   });
  31  | 
  32  |   test("[AUTH-002] Register using an existing email", async ({ request }) => {
  33  |     const ws = await createWorkspaceAdmin(request, "auth002");
  34  |     await test.step("Attempt duplicate signup with existing admin email", async () => {
  35  |       const dup = await apiPost(request, "/api/admin/signup", {
  36  |         name: "Duplicate Admin",
  37  |         email: ws.admin.email,
  38  |         password: "Password123!",
  39  |         academy_name: "Dup Academy",
  40  |       });
  41  |       expect(dup.status()).toBe(409);
  42  |       const body = await dup.json();
  43  |       expect(body.success).toBe(false);
  44  |     });
  45  |   });
  46  | 
  47  |   test("[AUTH-003] Login with valid credentials", async ({ page, request }) => {
  48  |     const ws = await createWorkspaceAdmin(request, "auth003");
  49  |     const loginPage = new LoginPage(page);
  50  | 
  51  |     await test.step("Navigate to /login and sign in with valid credentials", async () => {
  52  |       await loginPage.goto();
  53  |       await loginPage.login(ws.admin.email, ws.password);
  54  |     });
  55  | 
  56  |     await test.step("Verify redirect to /admin dashboard", async () => {
  57  |       await page.waitForURL(/\/admin/, { timeout: 15_000 });
  58  |       expect(page.url()).toContain("/admin");
  59  |     });
  60  |   });
  61  | 
  62  |   test("[AUTH-004] Login with incorrect password", async ({ page, request }) => {
  63  |     const ws = await createWorkspaceAdmin(request, "auth004");
  64  |     const loginPage = new LoginPage(page);
  65  | 
  66  |     await test.step("Submit login with wrong password", async () => {
  67  |       await loginPage.goto();
  68  |       await loginPage.login(ws.admin.email, "WrongPassword999!");
  69  |     });
  70  | 
  71  |     await test.step("Verify authentication rejected and user stays on /login", async () => {
  72  |       await page.waitForTimeout(1000);
  73  |       expect(page.url()).toContain("/login");
  74  |       const res = await apiPost(request, "/api/user/login", {
  75  |         email: ws.admin.email,
  76  |         password: "WrongPassword999!",
  77  |       });
  78  |       expect(res.status()).toBe(401);
  79  |     });
  80  |   });
  81  | 
  82  |   test("[AUTH-005] Login using unregistered email", async ({ request }) => {
  83  |     await test.step("Attempt login with unregistered email", async () => {
  84  |       const res = await apiPost(request, "/api/user/login", {
  85  |         email: uniqueEmail("nonexistent"),
  86  |         password: "AnyPassword123!",
  87  |       });
  88  |       expect(res.status()).toBe(401);
  89  |       const body = await res.json();
  90  |       expect(body.success).toBe(false);
  91  |     });
  92  |   });
  93  | 
  94  |   test("[AUTH-006] Verify automatic role detection", async ({ request }) => {
  95  |     const ws = await createWorkspaceAdmin(request, "auth006");
  96  |     const teacherEmail = uniqueEmail("teacher006");
  97  |     const studentEmail = uniqueEmail("student006");
  98  | 
  99  |     await test.step("Add teacher and student to workspace", async () => {
  100 |       const tRes = await apiPost(
  101 |         request,
  102 |         "/api/admin/add-teacher",
  103 |         { name: "Teacher 006", email: teacherEmail, department: "Science" },
  104 |         ws.admin,
  105 |       );
  106 |       expect(tRes.status()).toBe(200);
  107 |       const sRes = await apiPost(
  108 |         request,
  109 |         "/api/admin/add-student",
  110 |         { name: "Student 006", email: studentEmail, degree_program: "O-Level" },
  111 |         ws.admin,
  112 |       );
  113 |       expect(sRes.status()).toBe(200);
  114 |     });
  115 | 
  116 |     await test.step("Verify /api/user/login detects admin role automatically", async () => {
```