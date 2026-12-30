// Interactive Portfolio Logic — Mamidala Naga Charan Kumar
// Pure vanilla JavaScript (no external libraries)

document.addEventListener("DOMContentLoaded", () => {
  const OWNER_EMAIL = "mamidalanagacharankumar@gmail.com";

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Theme Toggle (dark default, light mode toggle saved in localStorage)
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }

  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
  });

  // 3. Mobile Navigation
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 4. Scroll Progress Bar
  const scrollProgress = document.getElementById("scrollProgress");
  const updateScrollProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 5. Smooth Typing Role Switcher in Hero
  const typedRole = document.getElementById("typedRole");
  const roles = [
    "CSE Undergraduate (2024–2028)",
    "Full-Stack Web Developer",
    "Problem Solver & DSA Learner",
    "Clean UI & Frontend Builder"
  ];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typedRole && !reduceMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const tick = () => {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        typedRole.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 55);
      } else {
        charIdx--;
        typedRole.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 280);
          return;
        }
        setTimeout(tick, 32);
      }
    };
    setTimeout(tick, 1900);
  }

  // 6. Mouse-follow Ambient Spotlight & Card Border Glow
  const root = document.documentElement;
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      root.style.setProperty("--mx", `${e.clientX}px`);
      root.style.setProperty("--my", `${e.clientY}px`);
    });

    document.querySelectorAll(".glow-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--card-mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--card-my", `${e.clientY - rect.top}px`);
      });
    });

    // Subtle 3D Tilt on featured cards & code window
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-2px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // 7. Reveal Animations on Scroll (+ Skills Bars & Timeline Fill)
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // 8. Animated Stat Counters
  const counters = document.querySelectorAll(".stat-num[data-count]");
  const animateCounter = (el) => {
    const startVal = parseFloat(el.dataset.start || "0");
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";

    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;
      el.textContent = current.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  // 9. Project Category Filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 10. Project Details Modal
  const PROJECT_DATA = {
    arenapulse: {
      badge: "Featured • Full-Stack",
      title: "ArenaPulse — Gaming Tournament Platform",
      desc: "A full-stack esports tournament platform where players discover and join events and organizers create and manage tournaments with race-safe registration handling.",
      highlights: [
        "JWT authentication with bcrypt password hashing and role-based access control (player / organizer)",
        "Race-safe transactional seat locking in MySQL so two players can never grab the last slot simultaneously",
        "Normalized relational schema with foreign keys, check constraints, indexes, and tournament_overview view",
        "Includes Postman API collection for verifying authentication and tournament endpoints"
      ],
      tech: ["React (Vite)", "Node.js", "Express.js", "MySQL", "JWT", "bcrypt"],
      link: "https://github.com/mamidalanagacharankumar-collab/Gaming-Tournament-Simulation"
    },
    ems: {
      badge: "Full-Stack • Python & SQL",
      title: "Employee Management System",
      desc: "A web-based employee management application built with Python Flask and MySQL to organize and streamline employee-related data operations.",
      highlights: [
        "Implemented full database operations for employee records, departments, attendance, payroll, and roles using SQL",
        "Created database views and stored procedures to organize data and support efficient retrieval",
        "Built with Python Flask backend connected to a relational MySQL database"
      ],
      tech: ["Python", "Flask", "MySQL", "SQL"],
      link: "https://github.com/mamidalanagacharankumar-collab",
      linkLabel: "View GitHub Profile ↗"
    },
    chatbot: {
      badge: "Frontend • JavaScript",
      title: "Rule-Based Chatbot",
      desc: "An interactive browser-based chatbot built using HTML, CSS, and JavaScript with dynamic message rendering and responsive chat styling.",
      highlights: [
        "Automated welcome message on launch with styled user and bot chat bubbles",
        "Animated typing indicator for a realistic conversational feel",
        "Real-time message handling powered by predefined rule-based responses"
      ],
      tech: ["HTML5", "CSS3", "JavaScript"],
      link: "https://github.com/mamidalanagacharankumar-collab/chatbot"
    },
    portfolio: {
      badge: "Frontend • UI Design",
      title: "Personal Portfolio Website",
      desc: "A modern, responsive personal portfolio built with pure HTML, CSS, and vanilla JavaScript — showcasing profile details, skills, projects, education, and contact links.",
      highlights: [
        "Smooth ambient animations, typing role switcher, scroll progress bar, and animated stat counters",
        "Category filtering, interactive project detail modals, and dark/light theme toggle",
        "Accessible contact form with validation and one-click email copying"
      ],
      tech: ["HTML5", "CSS3", "JavaScript"],
      link: "https://github.com/mamidalanagacharankumar-collab/MY-PORTFOLIO-"
    },
    todo: {
      badge: "Frontend • Layout",
      title: "To-Do List Web Page",
      desc: "A clean static to-do list web page demonstrating strong fundamentals in semantic HTML structure and crisp CSS styling.",
      highlights: [
        "Clear visual hierarchy for organizing daily tasks and checklists",
        "Semantic markup built cleanly without external CSS frameworks",
        "Focused on readability, spacing, and balanced layout"
      ],
      tech: ["HTML", "CSS"],
      link: "https://github.com/mamidalanagacharankumar-collab/TO-DO-LIST-"
    },
    amazon: {
      badge: "Frontend • Clone",
      title: "Amazon Clone Web Page",
      desc: "A static clone of the Amazon homepage built with HTML and CSS to practice replicating a real-world e-commerce layout.",
      highlights: [
        "Multi-section homepage featuring navigation bar, hero banner, and product grid cards",
        "Practiced flexbox/grid alignment, visual consistency, and styling polish",
        "Pure HTML and CSS implementation"
      ],
      tech: ["HTML", "CSS"],
      link: "https://github.com/mamidalanagacharankumar-collab/Amazon-clone-project"
    },
    eda: {
      badge: "Data Analysis • R",
      title: "Banking Dataset EDA",
      desc: "Exploratory Data Analysis performed on a banking dataset using R to uncover patterns, summary metrics, and data quality issues.",
      highlights: [
        "Initial data inspection and structured summary statistics",
        "Missing value analysis to verify dataset completeness",
        "Data visualization techniques highlighting key trends"
      ],
      tech: ["R", "Statistics", "Data Visualization"],
      link: "https://github.com/mamidalanagacharankumar-collab/Exploratory-Data-Analysis"
    }
  };

  const modal = document.getElementById("projectModal");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalTech = document.getElementById("modalTech");
  const modalLink = document.getElementById("modalLink");

  const openModal = (key) => {
    const data = PROJECT_DATA[key];
    if (!data || !modal) return;
    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
    modalTech.innerHTML = data.tech.map((t) => `<span>${t}</span>`).join("");
    modalLink.href = data.link;
    modalLink.textContent = data.linkLabel || "Open GitHub Repository ↗";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.project));
  });

  document.getElementById("modalClose")?.addEventListener("click", closeModal);
  document.getElementById("modalDismiss")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // 11. Toast Helper
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  // 12. Copy Email Button
  const copyBtn = document.getElementById("copyEmailBtn");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = OWNER_EMAIL;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    copyBtn.textContent = "Copied!";
    showToast("Email copied to clipboard!");
    setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
  });

  // 13. Contact Form Validation + Mailto Handoff
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const message = document.getElementById("senderMessage").value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = "Please fill in your name, email, and message.";
      formStatus.className = "form-status error";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      formStatus.className = "form-status error";
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;

    formStatus.textContent = "Opening your email app with the message ready to send!";
    formStatus.className = "form-status success";
    showToast("Opening email client…");
    contactForm.reset();
  });

  // 14. Active Nav Link Highlighting
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  sections.forEach((s) => navObserver.observe(s));
});
