import React from "react";
import { media } from "./media.js";

export const aboutIntro = (
  <div className="about-intro" >
          <p className="eyebrow">About</p>
          <h2 className="page-heading" id="about-title">How I <em>work.</em></h2>
          <p>I’m studying Informatics Engineering at Universitas Brawijaya. I’m drawn to projects that make technical ideas easier to use, from a PHP lesson to an interactive exercise on spotting phishing.</p>
          <p className="about-interest">I’m interested in cybersecurity and software development internships.</p>
          <ul className="skills" aria-label="Skills"><li>PHP</li><li>C++</li><li>Java</li><li>HTML &amp; CSS</li><li>Git &amp; GitHub</li><li>Web development</li><li>Team leadership</li></ul>
        </div>
);

export const experienceIntro = (
  <header className="experience-intro" >
          <div><p className="eyebrow">Experience</p><h2 className="page-heading" id="experience-title">Beyond the <em>code.</em></h2></div>
          <p>Teaching PHP, leading community outreach, and working with student teams at Brawijaya.</p>
        </header>
);

export const experienceNotes = (
  <div className="experience-notes" >
          <details name="background-notes" open={true}>
            <summary>Education<span className="note-toggle" aria-hidden="true"></span></summary>
            <ul className="credentials"><li><h4>Universitas Brawijaya</h4><p>Informatics Engineering · Faculty of Computer Science</p><p>Aug 2024–Expected Aug 2028 · GPA 3.44</p></li></ul>
          </details>
          <details name="background-notes">
            <summary>Training<span className="note-toggle" aria-hidden="true"></span></summary>
            <ul className="credentials"><li><h4>Backend Developer Training</h4><p>MySkill.id · Sep 2023</p></li></ul>
          </details>
        </div>
);

export const achievements = [
  { title: 'HackNusa National Hackathon', distinction: 'Top 30 Teams', issuer: 'Kaspersky and Telkom University', date: '3 Oct 2026', image: 'certificates/hacknusa-top-30.jpeg' },
  { title: 'TEKRA AI & Data Innovation Challenge', distinction: 'Third Place', issuer: 'HMDTIF FILKOM UB', date: '16 May–13 Jun 2026', image: 'certificates/tekra-third-place.jpeg' },
  { title: 'PHP Web Programming', distinction: 'Trainer', issuer: 'Rainusa Training Center & Certification', date: 'Sep 2026', image: 'certificates/rainusa-php-trainer.jpeg' },
  { title: 'TryHards Launching CTF', distinction: 'Participant', issuer: 'TryHards Community', date: '29 Aug 2026', image: 'certificates/tryhards-ctf.jpeg' },
  { title: 'HackNusa National Hackathon', distinction: 'Participation', issuer: 'Kaspersky and Telkom University', date: '3 Oct 2026', image: 'certificates/hacknusa-participation.jpeg' },
];

export const projects = [
  {
    id: "alethia-web",
    category: "web",
    preview: "Cybersecurity learning · Web",
    type: "Web · Security awareness",
    title: "ALETHIA Web",
    image: "alethia.webp",
    alt: "Glass envelope with a subtle blue glow",
    body: (<>
      <p>A bilingual web platform where learners practice identifying phishing through interactive scenarios in Indonesian and English.</p><p><strong>My role</strong> I led Team PTIhhhh in building the platform. We placed in the Top 30 at HackNusa 2026.</p><div className="project-links"><a href="https://alethia-cyber-learning.netlify.app/">Live demo</a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7534157987851059200/">HackNusa post</a></div>
    </>),
  },
  {
    id: "warva",
    category: "game",
    preview: "C++ · OpenGL · 3D simulation",
    type: "Game · C++ and OpenGL",
    title: "WARVA",
    image: "warva.webp",
    alt: "Three-dimensional concept art of a Javanese warung",
    body: (<>
      <p>A single-player 3D simulation of running a Javanese warung. Players stock ingredients, serve orders, hire staff, and manage parking across changing weather and events.</p><p><strong>My role</strong> I implemented staff hiring, customer vehicles, parking revenue, and dynamic weather and day–night lighting.</p><div className="project-links"><a href="https://github.com/Khelvinad/warva">GitHub repository</a></div>
    </>),
  },
  {
    id: "alethia-mobile",
    category: "mobile",
    preview: "Kotlin · Jetpack Compose · Android",
    type: "Android · Cybersecurity learning",
    title: "ALETHIA Mobile",
    image: "mobile.webp",
    alt: "Android phone with a security shield illustration",
    body: (<>
      <p>The native Android version of ALETHIA, built with Kotlin and Jetpack Compose, with a Next.js API and Supabase backend.</p><p><strong>My role</strong> I contributed to the Android app as part of the ALETHIA team.</p><div className="project-links"><a href="https://github.com/OzoraRR/Alethia-Mobile">GitHub repository</a></div>
    </>),
  },
  {
    id: "sitandur",
    category: "web",
    preview: "PHP · Supabase · PostgreSQL",
    type: "Web · PHP and Supabase",
    title: "SiTandur",
    image: "sitandur.webp",
    alt: "Terraced rice fields in a miniature landscape",
    body: (<>
      <p>A marketplace for short-term agricultural work. Farm managers post openings and review applicants. Workers can filter jobs and claim available slots.</p><p><strong>My role</strong> I built the PHP application with Supabase and PostgreSQL and configured its Docker-based deployment on Vercel.</p><div className="project-links"><a href="https://sitandur-abyurafif.vercel.app/">Live demo</a><a href="https://github.com/abyurafif/SiTandur">GitHub repository</a></div>
    </>),
  },
];

export const aboutStories = [
  { id: "build", label: "Build", date: "", content: (<>
      <figure className="about-image">
                <img src={media("warva.webp")} alt="A miniature Javanese warung from the WARVA concept illustration" width="1250" height="703" loading="lazy" />
                <figcaption>WARVA · Concept illustration</figcaption>
              </figure>
              <h3>Building things people can try.</h3>
              <p>With WARVA, I worked on the systems players interact with every shift, from hiring staff to parking, weather, and lighting.</p>
              <a className="story-link" href="#work">Explore my projects</a>
    </>) },
  { id: "teach", label: "Teach", date: "", content: (<>
      <figure className="about-image about-image-portrait">
                <img src={media("athaya-portrait.jpeg")} alt="Athaya Ra'uf Al - Albani in his Universitas Brawijaya blazer" width="1066" height="1600" loading="lazy" />
                <figcaption>Athaya Ra'uf Al - Albani</figcaption>
              </figure>
              <h3>Teaching by doing.</h3>
              <p>At PT Rainusa, I taught PHP web programming and mentored learners remotely. Teaching gave me practice explaining code clearly.</p>
              <a className="story-link" href="#experience/rainusa">See my Rainusa experience</a>
    </>) },
  { id: "lead", label: "Lead", date: "", content: (<>
      <figure className="about-image">
                <img src={media("alethia.webp")} alt="Concept illustration of a glass envelope for ALETHIA" width="1250" height="703" loading="lazy" />
                <figcaption>ALETHIA · Concept illustration</figcaption>
              </figure>
              <h3>Taking responsibility for the team.</h3>
              <p>I led Team PTIhhhh in building ALETHIA for HackNusa. I also led a university outreach team in Doko, working alongside faculty advisors and village stakeholders.</p>
              <a className="story-link" href="#experience/doko">See the Doko story</a>
    </>) },
];

export const experienceStories = [
  { id: "rainusa", label: "PT Rainusa", date: "Aug–Sep 2026", content: (<>
      <p className="experience-meta">PT Rainusa · Remote, Batam · Contract</p>
              <h3>Teaching <em>PHP.</em></h3>
              <p>I worked as a PHP Web Programming Instructor. I taught web programming remotely and mentored learners as they worked through the material.</p>
              <span className="experience-foot">August–September 2026</span>
    </>) },
  { id: "doko", label: "Doko outreach", date: "Jul–Aug 2026", content: (<>
      <p className="experience-meta">Mahasiswa Membangun Desa · Doko, East Java</p>
              <h3>Working with <em>a village.</em></h3>
              <p>As team lead and village coordinator, I led a student outreach team and coordinated our work with faculty advisors and village stakeholders.</p>
              <span className="experience-foot">July–August 2026</span>
    </>) },
  { id: "campus", label: "Campus teams", date: "2024–2025", content: (<>
      <p className="experience-meta">Universitas Brawijaya · Malang</p>
              <h3>Working in <em>student teams.</em></h3>
              <p>I took on roles in communications, event coordination, and campus sports.</p>
              <ul className="campus-roles">
                <li><strong>Public Relations Staff</strong><span>PORSIMABA · BIOS FILKOM UB · Sep–Nov 2025</span></li>
                <li><strong>Field Coordination &amp; Security Staff</strong><span>INTRIVIA · HMDTIF FILKOM UB · May–Nov 2025</span></li>
                <li><strong>Soccer Division Staff</strong><span>UASB Brawijaya · Jul 2024–Sep 2025</span></li>
                <li><strong>Event Organization Staff</strong><span>RBC · UASB Brawijaya · Aug 2024–Mar 2025</span></li>
              </ul>
    </>) },
];
