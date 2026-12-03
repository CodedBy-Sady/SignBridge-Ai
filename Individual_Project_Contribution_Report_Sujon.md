# Daffodil International University
## Department of Software Engineering
### Faculty of Science and Information Technology

---

# Individual Project Contribution Report

| | | Only for course Teacher <td colspan="5"/> | | | | |
|---|---|---|---|---|---|---|
| | | **Needs Improvement** | **Developing** | **Sufficient** | **Above Average** | **Total Mark** |
| **Allocate mark & Percentage** | | **25%** | **50%** | **75%** | **100%** | **15** |
| **Clarity** | 3 | | | | | |
| **Content Quality** | 6 | | | | | |
| **Spelling & Grammar** | 3 | | | | | |
| **Organization and Formatting** | 3 | | | | | |
| | | **Total obtained mark** <td colspan="4"/> | | | | |
| **Comments** | | <td colspan="5"/> | | | | |

---

**Semester:** Fall 2026  
**Team Name:** Team Interpreters  
**Student Name:** Md. Enamul Haque Sujon &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Student ID:** 241-35-XXX  
**Batch:** 42 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Section:** A2 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Course Code:** SE-331  
**Course Name:** Software Engineering Design Capstone Project  
**Course Teacher Name:** Rahat Uddin Azad &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Designation:** Lecturer  
**Submission Date:** 18/11/2026  

---

# SignBridge AI
### Connecting People Beyond Language: An Assistive, Two-Way Real-Time Communication Platform Bridging Deaf and Hearing Communities

---

## 1. My Role and Individual Responsibilities

My primary role in the **SignBridge AI** capstone project was **Frontend & Assistive UX/UI Architecture Lead & Cross-Platform Runtime Integration Engineer**. I was primarily responsible for conceptualizing, designing, and engineering the complete client-side user experience using **React.js**, **Vite**, and **Tailwind CSS**. My duties encompassed designing and building the high-fidelity interactive two-way communication simulator, engineering the multi-tier accessibility toolbar (dynamic font scaling, WCAG-compliant high-contrast theme engine, and auditory feedback toggles), implementing responsive global navigation with role-switching capabilities (`deaf_user` vs `hearing_user`), and resolving cross-platform development conflicts between macOS and Windows for the AI virtual environment and Express backend.

My individual contributions and architectural deliverables are detailed below:

### 1.1 Complete Frontend UI/UX Redesign and Component Architecture
I completely overhauled the user-facing interface of SignBridge AI to meet modern accessibility and aesthetic standards (`client/src/pages/LandingPage.jsx`, `client/src/index.css`). My responsibilities included:
* Authoring a detailed behavioral inventory (`REDESIGN_BASELINE.md`) to map all existing interactive elements, state bindings, authentication triggers, and routing paths prior to redesigning the interface.
* Designing a high-contrast, welcoming Hero Section featuring high-visibility CTA buttons, dynamic tagline typography, and seamless transitions into active communication channels.
* Modernizing the overall CSS design tokens in `client/src/index.css` by establishing dynamic variables for background elevation, high-contrast borders, focus rings, and accessible typography hierarchies.
* Ensuring zero layout breakage across desktop, tablet, and mobile screens through a mobile-first responsive grid system.
* **My Deliverable:** Modernized, high-contrast, fully responsive client interface architecture and baseline behavioral documentation (`LandingPage.jsx`, `index.css`, `REDESIGN_BASELINE.md`).

### 1.2 Two-Way Interactive Assistive Communication Simulator
To allow visitors, evaluators, and first-time users to experience the dual-modality power of SignBridge AI without requiring an active webcam or backend AI setup, I engineered a standalone, zero-dependency **Interactive Two-Way Simulator Studio** (`client/src/pages/LandingPage.jsx`):
* **Mode 1: Deaf Person Signs $\rightarrow$ Text Tokens $\rightarrow$ Spoken Aloud:** Designed an interactive sign-token grid featuring common vital phrases (Greeting, Medical Help, Restroom Inquiry, Thank You). Built client-side integration with the **Web Speech Synthesis API** (`useTextToSpeech`) to speak out translated sentences instantly upon card selection or audio button click.
* **Mode 2: Hearing Person Speaks $\rightarrow$ Big Clear High-Contrast Text:** Created a simulated speech recognition display tailored for deaf individuals, featuring oversized, clear typography, dynamic speaker status indicators, and simulated acoustic voice waveforms.
* Built tab-switching state architecture (`activeTab === 'deaf_to_hearing' | 'hearing_to_deaf'`) with smooth animation transitions and immediate tactile/auditory feedback.
* **My Deliverable:** Interactive, zero-hardware Two-Way Assistive Simulator Studio with client-side Speech Synthesis and deaf-friendly high-contrast reader (`LandingPage.jsx`).

### 1.3 Multi-Tier Accessibility Engine & Dynamic Theme System
Accessibility is the core foundation of assistive technology. I designed and implemented the global **Accessibility Quick Bar** integrated into the navigation system (`client/src/components/Navbar.jsx`, `client/src/context/AccessibilityContext.jsx`):
* **Dynamic Font Scaling Cycle:** Built a multi-step font scaling engine that cycles between Normal ($1.0\times$), Large ($1.2\times$), and Extra Large ($1.4\times$) scale factors. It dynamically injects root CSS classes (`.text-scale-large`, `.text-scale-xlarge`) onto `document.documentElement` and persists user preferences in `localStorage`.
* **WCAG 2.1 AA/AAA High-Contrast Theme Engine:** Engineered an instant high-contrast toggle that switches between an ultra-clear dark theme (`#0F172A`), crisp neon borders (`#38BDF8`), and deep black background cards (`#020617`), delivering a contrast ratio exceeding $7:1$ for users with low vision.
* **Auditory Cue Feedback Controller:** Implemented acoustic feedback toggles allowing hard-of-hearing or sighted users to turn auditory alert beeps on or off during communication events.
* **My Deliverable:** Global Accessibility Toolbar with dynamic font scaling, high-contrast theme switching, and persistent user preference state management (`Navbar.jsx`, `index.css`).

### 1.4 Dynamic Role-Adaptive Navigation & Global Component Architecture
I redesigned the global navigation bar (`client/src/components/Navbar.jsx`) and footer (`client/src/components/Footer.jsx`):
* **Dynamic Role Switcher:** Implemented a one-click role toggle chip allowing users to switch between `'deaf_user'` (purple accent badge) and `'hearing_user'` (emerald accent badge) with synchronized profile updates in `AuthContext`.
* **State-Aware Auth UI:** Built dynamic authentication controls that render user avatars, role indicators, and quick-disconnect buttons when authenticated, or modal triggers ("Sign In" / "Get Started") when logged out.
* **Accessible Mobile Drawer:** Designed a slide-out hamburger navigation drawer with mirrored accessibility controls, oversized touch targets ($\ge 48\times 48$ dp), and full ARIA keyboard navigation support.
* **Informational System Footer:** Built an accessible footer displaying WCAG 2.1 compliance badges, real-time subsystem indicators (Web Speech STT, Speech Synthesis TTS, Gemini LLM Bridge), and copyright information.
* **My Deliverable:** Dynamic role-switching navbar, accessible mobile drawer, and WCAG-compliant footer (`Navbar.jsx`, `Footer.jsx`).

### 1.5 Cross-Platform Runtime Integration & System Environment Standardization
During multi-developer collaboration across different operating systems (Windows and macOS), several severe environment incompatibilities surfaced. I diagnosed and resolved these critical bottlenecks:
* **Cross-Platform Virtual Environment Execution:** Fixed a critical issue where Windows command separators (`.venv\Scripts\python.exe`) failed on macOS (`sh: .venvScriptspython: command not found`). I re-engineered `package.json` with an inline Node.js runner that dynamically detects `process.platform === 'win32'` and selects the appropriate path format (`.venv/bin/python` for macOS/Linux vs `.venv\Scripts\python.exe` for Windows).
* **Server Port Collision & Graceful Error Handling:** Resolved the recurrent `EADDRINUSE: address already in use :::5001` error in Node.js by updating `server/server.js` with an automated port listener error catcher, preventing silent nodemon crashes during development.
* **Repository Sanitation:** Cleaned untracked OS-specific helper scripts, established strict `.gitignore` rules, and ensured uniform project execution across all developer workstations via standard `npm run dev`.
* **My Deliverable:** Universal cross-platform launch scripts in `package.json`, automated server error recovery in `server/server.js`, and standardized multi-platform developer workflow.

---

## 2. Functional Requirements I Contributed To

My contributions covered the frontend architecture, assistive accessibility suite, interactive demonstration system, and cross-platform development infrastructure defined in the Capstone Project Proposal:

* **FR-01: Accessible Two-Way Communication Interface Architecture**  
  Engineered the core client layout in `client/src/pages/LandingPage.jsx` and `client/src/components/Navbar.jsx`, establishing intuitive two-way interaction zones for deaf and hearing users with fluid responsiveness across mobile and desktop viewports.
* **FR-02: Zero-Dependency Interactive Demo Simulator**  
  Developed the interactive simulator module enabling instant client-side testing of sign-to-speech (Deaf-to-Hearing) and speech-to-text (Hearing-to-Deaf) pipelines with integrated Web Speech synthesis without requiring camera hardware permissions.
* **FR-03: Multi-Tier Accessibility Management (Font Scaling, High Contrast, Audio Feedback)**  
  Implemented the global accessibility engine providing dynamic 3-tier font scaling ($1\times, 1.2\times, 1.4\times$), WCAG 2.1 AA/AAA compliant high-contrast theme toggling, and auditory cue toggles persisted in browser `localStorage`.
* **FR-04: Dynamic Role Switching & Contextual Interface Adaptation**  
  Built the interactive role-toggle chip in the top navigation bar, enabling instantaneous switching between `'deaf_user'` and `'hearing_user'` profiles and updating global authentication context states.
* **FR-05: Cross-Platform Execution Framework & OS Virtual Environment Isolation**  
  Constructed universal, platform-agnostic npm runtime scripts in `package.json` that dynamically detect Windows vs macOS operating systems, enabling flawless multi-developer environment execution for Python AI modules and Express servers.
* **FR-06: Fully Responsive, Screen-Reader Accessible Navigation System & Modality HUD**  
  Engineered the semantic HTML5 navigation system and mobile slide-out drawer with dedicated ARIA labels, focus-visible outlines, oversized touch targets ($\ge 48$px), and live assistive subsystem status indicators.

---

## 3. Research and Learning (R&D)

During the development and redesign of SignBridge AI's frontend and cross-platform infrastructure, I conducted in-depth technical research in the following domains:

### 3.1 Web Content Accessibility Guidelines (WCAG 2.1 AA/AAA) & Cognitive Assistive Design
I conducted comprehensive research into WCAG 2.1 accessibility specifications, specifically focusing on visual impairments and hearing-loss accessibility. I studied contrast ratio mathematics, ensuring normal text achieves at least a $4.5:1$ contrast ratio and large text achieves at least $7:1$ under both light and dark modes. I learned the critical importance of non-auditory visual indicators (such as glowing borders, live text badges, and waveform animations) to inform deaf users that their speech partner is actively talking.

### 3.2 Dynamic CSS Variable Tokenization & Fluid Typography in Tailwind CSS
I explored modern design token architectures in Tailwind CSS and modern CSS3 custom properties (`var(--...)`). I investigated how to apply global typography scaling across deeply nested React component trees without causing text overflow, broken layout grids, or clipped flexbox containers. I mastered utilizing root-level DOM class mutation (`document.documentElement.classList`) coupled with relative `rem` units to achieve instantaneous, non-destructive font re-scaling.

### 3.3 Client-Side Web Speech Synthesis and Asynchronous Auditory Queues
I investigated the native browser `window.speechSynthesis` API for assistive applications. I researched speech utterance queuing, pitch/rate modulation, and edge cases where speech engines stall when triggered repeatedly in rapid succession. I learned how to manage utterance cancellations (`window.speechSynthesis.cancel()`) prior to initiating new speech syntheses, ensuring crisp and intelligible voice delivery for deaf user phrases.

### 3.4 Cross-Platform OS Architecture & Node.js Subprocess Environment Handling
Working in a team using both macOS (Unix/Darwin) and Windows (NT) exposed critical differences in shell execution, path separators (`/` vs `\`), and virtual environment folder structures (`.venv/bin/python` vs `.venv\Scripts\python.exe`). I researched cross-platform execution strategies in Node.js, studying `process.platform`, shell escaping rules, and inline Node command evaluation (`node -e "..."`) to construct unbreakable build scripts without relying on fragile external third-party dependencies.

### 3.5 Network Socket Lifecycle & Server Port Conflict Resolution in Node.js
I studied Unix network socket handling, TCP connection teardown lifecycles, and why the `EADDRINUSE` error occurs when a developer terminates a terminal process without gracefully shutting down the underlying child processes. I learned how to intercept POSIX signals (`SIGINT`, `SIGTERM`), handle `server.on('error', ...)` events in Express.js, and programmatically diagnose port occupancy using `lsof` and `fuser` utilities.

---

## 4. Development Strategy and Approach

I adhered to an agile, iterative, accessibility-first engineering methodology divided into seven structured phases:

* **Phase 1: Behavioral Inventory & Baseline Stability Auditing (`REDESIGN_BASELINE.md`)**  
  Before modifying a single line of production UI code, I conducted an exhaustive audit of all existing React routes (`/`, `/communicate`, `/history`, `/login`, `/register`), component props, authentication states, and accessibility hooks. I documented every interactive element and handler in `REDESIGN_BASELINE.md` to ensure zero regression during the UI overhaul.
* **Phase 2: Accessibility UX Research & Color Palette Selection**  
  Selected a modern, inclusive color palette conforming to WCAG 2.1 AA guidelines. Defined deep navy slate backgrounds (`#0B0F19`, `#1E293B`), accessible indigo/violet accents (`#6366F1`), and high-visibility status indicators (emerald green for hearing mode, vibrant purple for deaf mode).
* **Phase 3: Component-Driven Architecture & Reactive State Management**  
  Restructured the frontend codebase into modular, reusable React components (`Navbar.jsx`, `LandingPage.jsx`, `Footer.jsx`). Linked component states directly with `AccessibilityContext` and `AuthContext` to ensure global reactivity across user role toggles and accessibility switches.
* **Phase 4: Two-Way Interactive Simulator Engineering**  
  Designed and built the dual-tab interactive simulator studio. Integrated realistic pre-configured conversational phrases for both deaf and hearing scenarios, wired the Web Speech Synthesis engine for instant voice playback, and engineered animated speech wave visualizers.
* **Phase 5: Accessibility Quick Bar & Real-Time Theme Engine Implementation**  
  Built the top accessibility toolbar in the navbar. Implemented the dynamic 3-step font cycling engine with `localStorage` persistence, created high-contrast theme class toggling, and integrated sound cue toggles.
* **Phase 6: Cross-Platform Automation & Environment Conflict Resolution**  
  Diagnosed cross-platform virtual environment execution failures between Windows and macOS. Authored the OS-detecting inline runner script in `package.json`, added automated port collision protection in `server/server.js`, and updated `.gitignore` to prevent environment pollution.
* **Phase 7: Responsive Layout Optimization & Cross-Browser Verification**  
  Conducted rigorous end-to-end testing across modern browsers (Google Chrome, Safari, Firefox, Edge) and mobile screen resolutions. Verified clean compilation with `vite build` (completed in 1.48s with 0 errors) and zero console warnings.

---

## 5. Technical Challenges and Solutions

### 5.1 Designing an Intuitive Assistive Simulator Without Requiring Immediate Hardware Permissions
* **Challenge:** Many users and evaluators visiting the application might not have an active webcam, might be on a restrictive browser, or might hesitate to grant immediate camera permissions just to explore how the system works.
* **Solution:** I engineered the client-side **Interactive Two-Way Simulator Studio** inside `LandingPage.jsx`. It completely decouples demonstration from camera and backend hardware dependencies by utilizing pre-tokenized American Sign Language phrase cards connected directly to the browser's native `SpeechSynthesis` API. Users can experience the exact communication pipeline (Deaf sign $\rightarrow$ synthetic voice output, and Hearing speech $\rightarrow$ large high-contrast visual display) with a single tap.

### 5.2 Cross-Platform Path & Python Virtual Environment Collisions Between macOS and Windows
* **Challenge:** Team members developed across different platforms: Windows workstations expected `.venv\Scripts\python.exe` while macOS machines required `.venv/bin/python`. Running `npm run dev:ai` on macOS failed with `sh: .venvScriptspython: command not found` because backslashes were treated as escape characters.
* **Solution:** Instead of creating fragile OS-specific shell scripts that would break when pushed across Git branches, I engineered an inline, self-contained Node.js execution wrapper directly inside `package.json`:
  ```json
  "dev:ai": "node -e \"const p=process.platform==='win32'?'.venv\\\\Scripts\\\\python.exe':'.venv/bin/python'; require('child_process').spawn(p, ['app.py'], {cwd:'ai_engine', stdio:'inherit'});\""
  ```
  This command dynamically inspects `process.platform` at runtime, selects the correct path separator and executable structure, and launches the AI microservice seamlessly on any operating system.

### 5.3 Maintaining Strict High-Contrast WCAG Ratios Without Breaking Aesthetic Brand Identity
* **Challenge:** Creating a high-contrast mode often results in harsh, unappealing visuals that look like an unstyled wireframe, while standard modern minimalist dark themes often have low contrast ratios ($< 3:1$) that fail accessibility standards for visually impaired users.
* **Solution:** I implemented a specialized dual-layer theme architecture in `client/src/index.css`. The default theme uses soft slate gradients and frosted-glass card containers for aesthetic elegance, while the toggled `.theme-high-contrast` mode overrides background tokens with pure pitch black (`#000000`), solid deep slate cards (`#0F172A`), high-visibility cyan text highlights (`#38BDF8`), and crisp $2$px borders (`#475569`), strictly exceeding WCAG 2.1 AAA contrast ratios ($> 7:1$).

### 5.4 Node.js / Express Server Port Collision (`EADDRINUSE: port 5001`) During Development Cycles
* **Challenge:** During rapid frontend/backend restarts, background Node processes occasionally lingered on port `5001`. Subsequent execution of `npm run dev` threw an unhandled `EADDRINUSE: address already in use :::5001` error, crashing nodemon and blocking development.
* **Solution:** I updated `server/server.js` with defensive event-driven error handling on the HTTP server instance:
  ```javascript
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[SERVER ERROR] Port 5001 is already in use by another process.`);
      console.error(`[ACTION REQUIRED] Terminate the conflicting process using: kill -9 $(lsof -t -i:5001)`);
      process.exit(1);
    } else {
      throw err;
    }
  });
  ```
  This replaced cryptic unhandled exceptions with clear, actionable diagnostic messages and clean process termination.

---

## 6. Development Tools and AI Assistance

### 6.1 Development Tools and Technologies
* **React 18 & Vite:** Core frontend library and blazing-fast bundling tool for building dynamic, reactive user interfaces.
* **Tailwind CSS & PostCSS:** Utility-first styling framework used for responsive layout grids, dynamic theme classes, and custom animations.
* **Web Speech API (`SpeechSynthesis`):** Native browser speech synthesis engine used to generate vocal output in the interactive simulator.
* **Node.js & Express.js:** Backend runtime and server framework used for API routing, port configuration, and development concurrency.
* **Concurrently & Nodemon:** Development tooling enabling simultaneous execution of the frontend client and backend Express server.
* **Git & GitHub:** Distributed version control system used for feature-branch collaboration, pull request reviews, and merge management.
* **macOS Terminal (Zsh) & POSIX Utilities:** Unix terminal environment used for process inspection (`lsof`, `kill`), environment isolation, and script testing.

### 6.2 AI-Assisted Development & Representative Prompts
AI-assisted developer tooling was utilized during the development lifecycle for researching WCAG 2.1 accessibility color algorithms, generating cross-platform Node.js subprocess syntax, and verifying responsive Tailwind CSS layouts. All generated architectures, state bindings, components, and scripts were manually reviewed, adapted, and tested within the SignBridge AI codebase.

**Representative Engineering Prompts Used During Development:**
1. *"Write an inline cross-platform Node.js child_process command for package.json that checks process.platform to launch Python from .venv/bin/python on macOS and .venv\\Scripts\\python.exe on Windows without creating extra script files."*
2. *"How to implement a 3-step cycling font size accessibility scaler in React and Tailwind CSS that injects classes on document.documentElement and persists the setting in localStorage?"*
3. *"Design an interactive two-way communication simulator in React where a deaf user clicking a sign card triggers the browser's Web Speech API to vocalize the sentence with voice feedback status."*

### 6.3 My Individual Work Breakdown
My individual contributions encompass the design, implementation, and maintenance of the following core codebase files:

| File Path | Nature of Individual Contribution |
|---|---|
| `client/src/pages/LandingPage.jsx` | Full design & implementation of the landing page, Hero section, and Interactive Two-Way Simulator Studio (+1200 lines). |
| `client/src/components/Navbar.jsx` | Complete responsive navigation bar architecture, Accessibility Quick Bar, role toggle chip, and mobile drawer (+670 lines). |
| `client/src/components/Footer.jsx` | Designed the accessible system footer with live subsystem health indicators and WCAG compliance badges (+150 lines). |
| `client/src/index.css` | Defined dynamic CSS design tokens, high-contrast theme rules, font-scaling classes, and custom UI animations (+190 lines). |
| `REDESIGN_BASELINE.md` | Authored comprehensive pre-redesign baseline behavioral inventory of all routes, interactive elements, and state bindings. |
| `package.json` | Re-engineered cross-platform AI execution scripts with dynamic OS platform detection for Windows and macOS. |
| `server/server.js` | Implemented defensive HTTP server error catching for `EADDRINUSE` port 5001 collisions and clean process recovery. |
| `.gitignore` | Updated gitignore rules to prevent platform-specific run scripts and temporary cache artifacts from polluting the repository. |

---

## 7. Evidence of Individual Contributions

Below are designated screenshot evidence placeholders representing my technical deliverables. Clear step-by-step instructions are provided so you can capture and insert the exact screenshots directly into this report:

---

### 7.1 Screenshot Placeholder 1: SignBridge AI Modernized Landing Page Hero Section & Visual Branding

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|                      [INSERT PICTURE HERE: Modernized Landing Page Hero Section]                  |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. Run `npm run dev` in your terminal and open `http://localhost:3000` in Google Chrome.         |
|  2. Make sure the homepage is scrolled to the top showing the "Bridging Deaf & Hearing Worlds"    |
|     badge, the main headline "Talk to Anyone. Even Without Knowing Sign Language.", and the       |
|     call-to-action buttons ("Start Conversation" and "Create Free Account").                      |
|  3. Take a clean screenshot of the top hero area and paste the image directly into this box.     |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

### 7.2 Screenshot Placeholder 2: Interactive Assistive Simulator (Deaf-to-Hearing Mode with Spoken Audio Feedback)

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|             [INSERT PICTURE HERE: Interactive Simulator - Deaf to Hearing Voice Output]           |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. On `http://localhost:3000`, scroll down to the "Experience Two-Way Communication" simulator.  |
|  2. Click on the tab "1. Deaf Person Signs -> Speaks Aloud".                                      |
|  3. Click on the "Greeting" or "Medical Help" tile so the spoken translation is displayed and the |
|     audio button shows the active speaking state.                                                 |
|  4. Capture a screenshot showing the interactive tiles, recognized tokens, and the spoken        |
|     sentence display panel, and paste the image here.                                             |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

### 7.3 Screenshot Placeholder 3: Interactive Assistive Simulator (Hearing-to-Deaf Mode with High-Contrast Text Display)

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|           [INSERT PICTURE HERE: Interactive Simulator - Hearing to Deaf Large Text Panel]         |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. On the same interactive simulator, click on tab "2. Hearing Person Speaks -> Big Clear Text". |
|  2. Click on one of the sample phrases (e.g., "The doctor is available on the second floor,       |
|     room 204") to trigger the simulated speech waveform and high-contrast reader display.        |
|  3. Take a screenshot showing the large, crisp text panel designed for deaf communication and     |
|     paste the image here.                                                                         |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

### 7.4 Screenshot Placeholder 4: Multi-Tier Accessibility Quick Bar & High-Contrast Mode in Action

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|             [INSERT PICTURE HERE: Accessibility Quick Bar & High-Contrast Theme Active]           |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. Look at the top-right of the navigation bar where the Accessibility Quick Bar is located.    |
|  2. Click the High Contrast toggle button (sun/moon icon) to activate High-Contrast Dark Mode.    |
|  3. Click the Font Size button (A icon) so the font scaling indicator shows Large (1.2x) or       |
|     Extra Large (1.4x).                                                                           |
|  4. Capture a screenshot showing the navigation bar with active high-contrast styling and scaled  |
|     typography, and paste the image here.                                                         |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

### 7.5 Screenshot Placeholder 5: Cross-Platform Node Engine Execution & Dual Client/Server Concurrency (`npm run dev`)

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|            [INSERT PICTURE HERE: Terminal Execution of `npm run dev` on macOS / Windows]          |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. Open your macOS terminal in the `SignBridge-Ai-main` project root.                            |
|  2. Run the command: `npm run dev`                                                                |
|  3. Ensure the terminal output shows both `dev:server` (nodemon running on port 5001) and         |
|     `dev:client` (Vite ready at http://localhost:3000/) executing concurrently with zero errors.  |
|  4. Take a clear screenshot of the terminal log window and paste the image here.                 |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

### 7.6 Screenshot Placeholder 6: GitHub Commit History & Pull Request Evidence on Branch `Sujons_Part`

```
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|               [INSERT PICTURE HERE: GitHub Commit History on Branch `Sujons_Part`]                |
|                                                                                                   |
|  Instructions for Sujon:                                                                          |
|  1. Open your browser and go to: `https://github.com/CodedBy-Sady/SignBridge-Ai/commits/main`     |
|     or open your local Git log via terminal: `git log --oneline -n 10`                            |
|  2. Highlight your commits:                                                                       |
|     - Commit `b682bd7`: "Redesign the UI" / PR #10 ("new home ui designed by sujon")             |
|     - Commit `d229732`: "mac & windows run conflict solved" (author: ensujon01)                  |
|  3. Capture a clear screenshot showing your commits and author name (`ensujon01` / `MacBook`),   |
|     and paste the image here.                                                                     |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

## 8. Conclusion

Working as the Frontend & Assistive UX/UI Architecture Lead and Cross-Platform Integration Engineer on the **SignBridge AI** capstone project provided me with invaluable real-world software engineering experience. It allowed me to bridge modern web engineering practices with empathetic, user-centered assistive accessibility design.

My individual contributions directly enabled:
1. **A Complete, Inclusive Frontend Experience:** Redesigned the entire client interface using React 18, Vite, and Tailwind CSS, creating a welcoming, visually compelling, and deeply functional entry point for deaf, hard-of-hearing, and hearing individuals.
2. **Interactive Zero-Hardware Communication Demonstration:** Engineered the Two-Way Assistive Simulator Studio with client-side Speech Synthesis and deaf-friendly high-contrast reader panels, enabling instant user engagement without requiring active camera or backend setups.
3. **Multi-Tier Accessibility Architecture:** Built a persistent, multi-step font scaling engine, a WCAG 2.1 AA/AAA compliant high-contrast theme switcher, and auditory cue controllers that adapt the application to users of varying visual and physical abilities.
4. **Dynamic Role-Adaptive Interface:** Integrated seamless role-switching mechanisms allowing users to effortlessly transition between `'deaf_user'` and `'hearing_user'` operational contexts.
5. **Cross-Platform Engineering Standardization:** Eliminated operating system collisions between macOS and Windows by authoring platform-agnostic execution scripts in `package.json` and implementing defensive socket conflict recovery in the Express backend.

This capstone project enhanced my skills in component architecture, assistive design guidelines (WCAG), cross-platform shell environments, and collaborative Git workflows. My deliverables serve as the primary human touchpoint for SignBridge AI, ensuring that advanced artificial intelligence and computer vision models are accessible, intuitive, and truly empowering for individuals communicating across language and hearing barriers.
