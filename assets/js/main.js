const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COUNT = 34;
    let width = 0;
    let height = 0;
    let animationId = 0;
    let particles = [];

    function makeParticles() {
        particles = Array.from({ length: COUNT }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.4 + 1,
            dx: (Math.random() - 0.5) * 0.22,
            dy: (Math.random() - 0.5) * 0.22,
            o: Math.random() * 0.1 + 0.07,
        }));
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        makeParticles();
        drawFrame();
    }

    function drawFrame() {
        ctx.clearRect(0, 0, width, height);
        for (const particle of particles) {
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(215, 153, 33, ${particle.o})`;
            ctx.fill();
        }
    }

    function tick() {
        for (const particle of particles) {
            particle.x += particle.dx;
            particle.y += particle.dy;

            if (particle.x < -4) particle.x = width + 4;
            if (particle.x > width + 4) particle.x = -4;
            if (particle.y < -4) particle.y = height + 4;
            if (particle.y > height + 4) particle.y = -4;
        }
        drawFrame();
        animationId = window.requestAnimationFrame(tick);
    }

    function start() {
        if (animationId || reducedMotion.matches || document.hidden) return;
        animationId = window.requestAnimationFrame(tick);
    }

    function stop() {
        if (!animationId) return;
        window.cancelAnimationFrame(animationId);
        animationId = 0;
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            stop();
        } else {
            start();
        }
    });

    const handleMotionChange = () => {
        if (reducedMotion.matches) {
            stop();
            drawFrame();
        } else {
            start();
        }
    };

    if (typeof reducedMotion.addEventListener === "function") {
        reducedMotion.addEventListener("change", handleMotionChange);
    } else if (typeof reducedMotion.addListener === "function") {
        reducedMotion.addListener(handleMotionChange);
    }

    start();
}

function setupNavigation() {
    const header = document.querySelector(".site-header");
    const nav = document.getElementById("site-nav");
    const toggle = document.querySelector(".nav-toggle");

    if (header) {
        const syncHeader = () => {
            header.classList.toggle("is-scrolled", window.scrollY > 12);
        };
        syncHeader();
        window.addEventListener("scroll", syncHeader, { passive: true });
    }

    if (!nav || !toggle) return;

    const closeNav = () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
    };

    const openNav = () => {
        nav.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", () => {
        if (nav.classList.contains("is-open")) {
            closeNav();
        } else {
            openNav();
        }
    });

    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", (event) => {
        if (!nav.classList.contains("is-open")) return;
        if (nav.contains(event.target) || toggle.contains(event.target)) return;
        closeNav();
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) closeNav();
    });
}

function setupActiveSection() {
    const links = Array.from(
        document.querySelectorAll('.site-nav a[href^="#"]'),
    );
    if (!links.length) return;

    const pairs = links
        .map((link) => {
            const id = link.getAttribute("href");
            const section = id ? document.querySelector(id) : null;
            return section ? { link, section } : null;
        })
        .filter(Boolean);

    if (!pairs.length) return;

    const syncActive = () => {
        const offset =
            (document.querySelector(".site-header")?.offsetHeight || 0) + 24;
        let current = null;

        for (const pair of pairs) {
            if (pair.section.getBoundingClientRect().top <= offset) {
                current = pair;
            }
        }

        for (const pair of pairs) {
            const active = pair === current;
            pair.link.classList.toggle("is-active", active);
            if (active) {
                pair.link.setAttribute("aria-current", "true");
            } else {
                pair.link.removeAttribute("aria-current");
            }
        }
    };

    syncActive();
    window.addEventListener("scroll", syncActive, { passive: true });
    window.addEventListener("resize", syncActive);
}

function setupReveal() {
    if (reducedMotion.matches) return;
    if (typeof IntersectionObserver !== "function") return;

    const sections = Array.from(document.querySelectorAll(".section"));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        },
        { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
    );

    for (const section of sections) {
        section.classList.add("reveal");
        observer.observe(section);
    }
}

function setupCopyEmail() {
    const button = document.querySelector(".copy-email");
    if (!button) return;

    const email = button.dataset.email;
    if (!email) return;

    button.addEventListener("click", async () => {
        const original = button.textContent;
        try {
            await navigator.clipboard.writeText(email);
            button.textContent = "copied";
            button.classList.add("is-copied");
        } catch {
            window.location.href = `mailto:${email}`;
            return;
        }

        window.setTimeout(() => {
            button.textContent = original;
            button.classList.remove("is-copied");
        }, 1800);
    });
}

setupParticles();
setupNavigation();
setupActiveSection();
setupReveal();
setupCopyEmail();
