<div align="center">

<a href="https://kidounguyen25.github.io/KidouNguyen25/">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/hero.webp" width="100%" alt="A manga volume about Kidou Nguyen opens on a desk at night and its panels start to move"/>
</a>

### [▶ Open the book](https://kidounguyen25.github.io/KidouNguyen25/)

</div>

## Chapter 01 · Identity

<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-2">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-2.webp" width="100%" alt="Pages 2 and 3: Nguyễn Đức Toàn, IT student at UET"/>
</a>

> **Nguyễn Đức Toàn** — Information Technology student at **UET**, working across software engineering, cybersecurity, GIS, computer vision and AI-assisted development workflows.
>
> My focus is building **practical systems instead of isolated demos**: tools that can be tested, improved, documented and reused.

## Chapter 02 · Vectors

<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-4">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-4.webp" width="100%" alt="Pages 4 and 5: Software Engineering and Cybersecurity"/>
</a>
<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-6">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-6.webp" width="100%" alt="Pages 6 and 7: GIS and Computer Vision, and AI-Assisted Development"/>
</a>

<details>
<summary><b>Read the directions as plain text</b></summary>

- **Software Engineering** — web applications with live deployments; automation with Git, GitHub Actions and CI gates; clean repositories, ADRs, documentation and reproducible setup; JavaScript, TypeScript, Python, PowerShell, Java and C/C++.
- **Cybersecurity** — CTF writeups across cryptography, forensics and web; vulnerability evidence from CISA KEV, NVD, OSV and MITRE ATT&CK; cryptography analysis, especially RSA-based challenges. Long-term direction: applied cybersecurity and security engineering.
- **GIS & Computer Vision** — land-change detection from UAV, flycam and Sentinel-2 imagery; VN-2000 → WGS84 coordinate transforms; QGIS / PyQGIS automation and GeoTIFF workflows; object detection from UAV or satellite imagery.
- **AI-Assisted Development** — Windows-native multi-agent orchestration; chief / worker agents with cost-aware reasoning; the repository as persistent project memory with ADR-driven decisions; local models with Ollama where practical.

</details>

## Chapter 03 · Builds

<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-10">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-10.webp" width="100%" alt="Pages 10 and 11: CrocCoc and MatchMate"/>
</a>
<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-12">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-12.webp" width="100%" alt="Pages 12 and 13: OTT Arena and the sea farm detectors"/>
</a>
<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-14">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-14.webp" width="100%" alt="Pages 14 and 15: ViToxic-Robust and Capture The Flag"/>
</a>

| Project | What it does | Built with |
| --- | --- | --- |
| **[Change Detection System](https://github.com/KidouNguyen25/change-detection-system)** | Compares two dates of UAV, flycam or Sentinel-2 imagery and maps land-surface and mangrove change. Writes GeoPackage, Shapefile, GeoTIFF and PDF. | Python, FastAPI, Google Earth Engine, Docker |
| **[CrocCoc](https://github.com/KidouNguyen25/CrocCoc)** · [download](https://github.com/KidouNguyen25/CrocCoc/releases/latest) | Windows app that sends files between computers with a short code, end-to-end encrypted through the croc protocol. | Go, Wails, TypeScript |
| **MatchMate** · [live](https://matchmate-frontend-v2.vercel.app) · [web](https://github.com/KidouNguyen25/matchmate-frontend-v2) · [API](https://github.com/KidouNguyen25/matchmate-backend-v2) | Team project. Finds a badminton court and players of the right level, without overfull or overlapping sessions under load. | React, Leaflet, FastAPI, SQLite |
| **[OTT Arena](https://github.com/KidouNguyen25/how-i-organize-a-contest)** | Tournament platform where bots in C++, C, Rust or Go play a 9×9 game of scissors, hammer, paper and king. | Python, SQLite, Docker |
| **[SPOT6 Cage Detection](https://github.com/KidouNguyen25/fishcage-detection-spot6)** | QGIS plugin that finds and classifies aquaculture cages in SPOT6 imagery. The model is a pilot and is not validated yet. | PyQGIS, YOLO OBB, K-means |
| **[BuoyLine Detection](https://github.com/KidouNguyen25/buoyline-detection)** | QGIS algorithm that finds buoys and buoy rows in georeferenced imagery. Not validated against a labelled set yet. | PyQGIS, OpenCV |
| **[ViToxic-Robust](https://github.com/KidouNguyen25/ViToxic-Robust)** | Toxic speech detection for Vietnamese comments: the behaviour, the target and the words that carry it. | Python, PyTorch, ViSoBERT |
| **[Extracto](https://github.com/KidouNguyen25/Extracto)** | Team project. Event and information extraction with OneIE, trained on WikiEvents, with ablation and error analysis. | Python, Jupyter |
| **[Capture The Flag](https://github.com/KidouNguyen25/Capture-The-Flag)** | Writeups from picoCTF 2022 and 2024, picoGym and Advent of OSINT 2024. | Cryptography, forensics, OSINT, system security, web |

<details>
<summary><b>In the lab and on the shelf</b></summary>

- **CyberSecurity Evidence Observatory** — the initial architecture of a research-grade platform for collecting and analysing cybersecurity evidence. Hourly, deterministic ingestion from authoritative sources (CISA KEV, NVD, OSV, GitHub Security Advisories, MITRE CWE / CAPEC / ATT&CK) with preserved provenance. Retrieved content is always treated as untrusted data, and nothing passes without validation.
- **AI Company** — a Windows-native multi-agent AI company orchestration platform. A chief agent plans, a worker fleet executes, and every milestone passes a gate backed by local CI evidence. Architecture decisions are recorded as ADRs, and the repository is the persistent memory.
- **[VNU Course Registration](https://github.com/KidouNguyen25/VNU-dangkyhocphan-premium)** — back end that keeps class sizes right when many students register at once. Java, Spring Boot, PostgreSQL.
- **[KHDL Mindmap](https://github.com/KidouNguyen25/khoa-hoc-du-lieu)** · [live](https://kidounguyen25.github.io/khoa-hoc-du-lieu/) — a data science course as an interactive mindmap. React, KaTeX.
- **[REST API Guidelines VN](https://github.com/KidouNguyen25/api-guidelines-vn)** · [live](https://kidounguyen25.github.io/api-guidelines-vn/) — Vietnamese translation of the Microsoft REST API Guidelines.
- **[Start with Git](https://github.com/KidouNguyen25/Where-do-I-start-with-git)** · [live](https://kidounguyen25.github.io/Where-do-I-start-with-git/) — Git, VS Code and GitHub from zero, in Vietnamese.
- **[MazeLab 3D](https://github.com/KidouNguyen25/AIT2004_MazeLab3D)** — build, generate and solve mazes with BFS and A*. PySide6.
- **[Learn NLP from scratch](https://github.com/KidouNguyen25/Learn-NLP-from-scratch)** — notes and assignments from the NLP course at VNU-UET.
- **[Pub/sub demo](https://github.com/KidouNguyen25/Pusub-demo)** — one message, three readers. RabbitMQ, Node.js.

</details>

## Chapters 04 and 05 · Arsenal and Protocol

<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-18">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-18.webp" width="100%" alt="Languages: Python, Java, C, C++, JavaScript, TypeScript, SQL, Bash, PowerShell. Libraries: React, Vite, Three.js, PyQGIS, OpenCV, YOLO, SDL2, PySide6. GIS: QGIS, GeoTIFF, SHP, GeoPackage. Tools: Git, GitHub Actions, VS Code, IntelliJ IDEA, Docker, Vercel, Ollama, Antigravity. Working style: logically structured, testable, documented, reproducible, long-term, resistant to context loss."/>
</a>

## Chapter 06 · Trajectory

<a href="https://kidounguyen25.github.io/KidouNguyen25/#page-20">
  <img src="https://kidounguyen25.github.io/KidouNguyen25/assets/manga/readme/spread-20.webp" width="100%" alt="Pages 20 and 21: directions, and Kidou leaping at the reader under the words Build systems that survive"/>
</a>

> This account is a technical record of growth: coursework, research, prototypes, experiments and production-ready tools.
> The goal is not to collect unfinished repositories — it is to build systems that **survive review, testing, refactoring and real use.**
