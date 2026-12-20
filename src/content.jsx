import React from "react";
import { media } from "./media.js";
import { dokoPhotos, hacknusaPhotos, teachingPhotos } from "./PhotoSlides.jsx";
import { warvaMedia } from "./warva-media.js";
import identityDetectionCover from "./assets/identity-detection-lab-cover.webp";
import alethiaMobileCover from "./assets/alethia-mobile-cover.webp";
import sitandurCover from "./assets/sitandur-cover.webp";

export const experienceNotes = (
  <div className="experience-notes" data-scroll-fragment>
          <details name="background-notes" open={true}>
            <summary>Education<span className="note-toggle" aria-hidden="true"></span></summary>
            <ul className="credentials"><li><h4>Universitas Brawijaya</h4><p>Informatics Engineering · Faculty of Computer Science</p><p>Aug 2024–Expected Aug 2028 · GPA 3.46</p></li></ul>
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
    id: "identity-detection-lab",
    category: "security",
    type: "Security · Python CLI",
    title: "Identity Detection Lab",
    imageSrc: identityDetectionCover,
    alt: "Sign-in activity from multiple accounts converging into an amber alert",
    caption: "Sign-in correlation",
    body: (<>
      <p>A Python detection lab that correlates failed sign-ins with account history, ranks suspicious logins, and shows the evidence behind each alert. It compares detection thresholds on synthetic logs using precision and recall.</p>
      <div className="project-links"><a href="https://github.com/athayaalbani-lang/identity-detection-lab">GitHub repository</a></div>
    </>),
  },
  {
    id: "alethia-web",
    category: "web",
    preview: "Cybersecurity learning · Web",
    type: "Web · Security awareness",
    title: "ALETHIA Web",
    image: "work/alethia-web.webp",
    alt: "ALETHIA Web welcome screen for the security practice platform",
    caption: "Web app welcome screen",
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
    ...warvaMedia,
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
    imageSrc: alethiaMobileCover,
    cover: true,
    alt: "ALETHIA Mobile cover with a phone displaying a message and a phishing warning symbol",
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
    imageSrc: sitandurCover,
    cover: true,
    alt: "SiTandur cover with two farm workers walking through terraced rice fields",
    body: (<>
      <p>A marketplace for short-term agricultural work. Farm managers post openings and review applicants. Workers can filter jobs and claim available slots.</p><p><strong>My role</strong> I built the PHP application with Supabase and PostgreSQL and configured its Docker-based deployment on Vercel.</p><div className="project-links"><a href="https://sitandur-abyurafif.vercel.app/">Live demo</a><a href="https://github.com/abyurafif/SiTandur">GitHub repository</a></div>
    </>),
  },
];

export const experienceStories = [
  { id: "rainusa", context: "PT Rainusa · Remote, Batam · Contract", date: "Aug–Sep 2026", photos: teachingPhotos, content: (<>
              <h3>Teaching <em>PHP.</em></h3>
              <p>I worked as a PHP Web Programming Instructor. I taught web programming remotely and mentored learners as they worked through the material.</p>
    </>) },
  { id: "doko", context: "Mahasiswa Membangun Desa · Doko, East Java", date: "Jul–Aug 2026", photos: dokoPhotos, content: (<>
              <h3>Working with <em>a village.</em></h3>
              <p>As team lead and village coordinator, I led a student outreach team and coordinated our work with faculty advisors and village stakeholders.</p>
    </>) },
  { id: "hacknusa", context: "HackNusa 2026 · National Team Lead", date: "2026", photos: hacknusaPhotos, content: (<>
              <h3>Leading a <em>national team.</em></h3>
              <p>I led Team PTIhhhh at HackNusa 2026 as we built ALETHIA, a gamified anti-phishing learning platform. Our project placed in the Top 30 teams.</p>
    </>) },
];
