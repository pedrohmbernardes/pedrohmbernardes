document.addEventListener("DOMContentLoaded", () => {
    // 1. Navegação Suave (Aplica para TODOS os links internos, incluindo os botões)
    const header = document.querySelector(".header");
    const allInternalLinks = document.querySelectorAll('a[href^="#"]');

    allInternalLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            const targetId = this.getAttribute("href");
            if (targetId === "#") return;

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();

            const headerHeight = header ? header.offsetHeight : 0;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerHeight - 20;

            const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            window.scrollTo({
                top: offsetPosition,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    });

    // 2. Estado Ativo na Navegação com IntersectionObserver (APENAS PARA O MENU!)
    // Mudamos o seletor para pegar apenas os links que têm a classe .nav-link
    const navMenuLinks = document.querySelectorAll('.nav-link');

    if ("IntersectionObserver" in window) {
        const sections = document.querySelectorAll("section[id]");
        const observerOptions = {
            root: null,
            rootMargin: "-20% 0px -60% 0px",
            threshold: 0
        };

        const observerCallback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const currentId = entry.target.getAttribute("id");

                    navMenuLinks.forEach(link => {
                        const linkHref = link.getAttribute("href");
                        if (linkHref === `#${currentId}`) {
                            link.classList.remove("text-[#94a3b8]");
                            link.classList.add("text-[#0ea5e9]");
                            link.setAttribute("aria-current", "page");
                        } else {
                            link.classList.remove("text-[#0ea5e9]");
                            link.classList.add("text-[#94a3b8]");
                            link.removeAttribute("aria-current");
                        }
                    });
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        sections.forEach(section => {
            observer.observe(section);
        });
    }

    // 3. Controle do Menu Mobile
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    if (mobileMenuBtn && mobileMenu) {
        const toggleMenu = () => {
            const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";

            if (isExpanded) {
                // Fechar menu
                mobileMenu.classList.add("hidden");
                mobileMenuBtn.setAttribute("aria-expanded", "false");
            } else {
                // Abrir menu
                mobileMenu.classList.remove("hidden");
                mobileMenuBtn.setAttribute("aria-expanded", "true");
            }
        };

        mobileMenuBtn.addEventListener("click", toggleMenu);

        // Fechar ao clicar em um link
        navMenuLinks.forEach(link => {
            link.addEventListener("click", () => {
                if (!mobileMenu.classList.contains("hidden") && window.innerWidth < 768) {
                    toggleMenu();
                }
            });
        });

        // Fechar ao pressionar Escape
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !mobileMenu.classList.contains("hidden") && window.innerWidth < 768) {
                toggleMenu();
                mobileMenuBtn.focus();
            }
        });
    }

    // 4. Animação Reveal ao Rolar (Scroll)
    const revealElements = document.querySelectorAll(".reveal");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
        const revealOptions = {
            root: null,
            rootMargin: "0px 0px -10% 0px",
            threshold: 0.1
        };

        const revealCallback = (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("reveal-visible");
                    observer.unobserve(entry.target);
                }
            });
        };

        const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

        revealElements.forEach(el => {
            revealObserver.observe(el);
        });
    } else {
        // Fallback para fallback manual ou redução de movimento
        revealElements.forEach(el => {
            el.classList.add("reveal-visible");
        });
    }

    // 5. Botão Voltar ao Topo (SCADA Up-Link)
    const backToTopBtn = document.getElementById("back-to-top");

    if (backToTopBtn) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove("opacity-0", "translate-y-10", "pointer-events-none");
                backToTopBtn.classList.add("opacity-100", "translate-y-0", "pointer-events-auto");
            } else {
                backToTopBtn.classList.add("opacity-0", "translate-y-10", "pointer-events-none");
                backToTopBtn.classList.remove("opacity-100", "translate-y-0", "pointer-events-auto");
            }
        });

        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    }

    // 6. Timeline Dinâmica e Scroll Progress
    const timelines = document.querySelectorAll(".timeline");

    if (timelines.length > 0 && !prefersReducedMotion) {
        const timelineItemOptions = {
            root: null,
            rootMargin: "-20% 0px -40% 0px",
            threshold: 0
        };

        const timelineItemObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("timeline-item-active");
                    entry.target.classList.remove("timeline-item-passed");
                } else {
                    entry.target.classList.remove("timeline-item-active");
                    if (entry.boundingClientRect.y < 0) {
                        entry.target.classList.add("timeline-item-passed");
                    } else {
                        entry.target.classList.remove("timeline-item-passed");
                    }
                }
            });
        }, timelineItemOptions);

        let ticking = false;

        const updateTimelineProgress = () => {
            timelines.forEach(timeline => {
                const rect = timeline.getBoundingClientRect();
                const windowHeight = window.innerHeight;

                // Timeline começa a preencher quando entra 30% na tela
                const startOffset = windowHeight * 0.7;

                let progress = 0;

                if (rect.top <= startOffset) {
                    const totalScroll = rect.height;
                    const currentScroll = startOffset - rect.top;
                    progress = Math.min(Math.max(currentScroll / totalScroll, 0), 1);
                }

                timeline.style.setProperty("--timeline-progress", progress);
            });
            ticking = false;
        };

        window.addEventListener("scroll", () => {
            if (!ticking) {
                window.requestAnimationFrame(updateTimelineProgress);
                ticking = true;
            }
        }, { passive: true });

        document.querySelectorAll(".timeline-item").forEach(item => {
            timelineItemObserver.observe(item);
        });

        updateTimelineProgress();
    }

    // 7. Interactive Cards (Glow / Glare Effect)
    const systemCards = document.querySelectorAll(".system-card");

    if (systemCards.length > 0 && !prefersReducedMotion) {
        // Usa requestAnimationFrame para não engasgar no mousemove
        let mouseTicking = false;

        systemCards.forEach(card => {
            card.addEventListener("mousemove", (e) => {
                if (!mouseTicking) {
                    window.requestAnimationFrame(() => {
                        const rect = card.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;

                        card.style.setProperty("--mouse-x", `${x}px`);
                        card.style.setProperty("--mouse-y", `${y}px`);
                        mouseTicking = false;
                    });
                    mouseTicking = true;
                }
            });
        });
    }
});

// =========================================
// MOTOR DE PARTÍCULAS (CANVAS)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    let particlesArray = [];
    
    // Cores do Design System: Ciano, Esmeralda, Âmbar
    const colors = ["#0ea5e9", "#10b981", "#f59e0b"];
    
    // Ajusta o tamanho do canvas
    function setCanvasSize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    // Otimização para resize (Recalcula sem quebrar)
    window.addEventListener("resize", () => {
        setCanvasSize();
        initParticles();
    });
    
    // Classe da Partícula
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5; // Tamanho entre 0.5 e 2.5px
            this.speedX = Math.random() * 0.5 - 0.25; // Eixo X suave
            this.speedY = Math.random() * 0.5 - 0.75; // Flutuando para cima
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.opacity = Math.random() * 0.5 + 0.1;
            this.fadeSpeed = Math.random() * 0.005 + 0.001;
            this.fadingOut = Math.random() > 0.5;
        }
        
        update() {
            // Física de movimento
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Loop infinito: se sair por cima, nasce embaixo
            if (this.y < 0) {
                this.y = canvas.height;
                this.x = Math.random() * canvas.width;
            }
            if (this.x < 0 || this.x > canvas.width) {
                this.speedX *= -1;
            }
            
            // Efeito de oscilação luminosa (Pulse)
            if (this.fadingOut) {
                this.opacity -= this.fadeSpeed;
                if (this.opacity <= 0.1) this.fadingOut = false;
            } else {
                this.opacity += this.fadeSpeed;
                if (this.opacity >= 0.8) this.fadingOut = true;
            }
        }
        
        draw() {
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Inicialização da Matriz de Partículas
    function initParticles() {
        particlesArray = [];
        // Menos partículas no mobile para garantir performance fluida
        const numberOfParticles = window.innerWidth < 768 ? 40 : 80;
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }
    
    // Ciclo de Varredura de Animação
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        requestAnimationFrame(animateParticles);
    }
    
    // Sequência de Boot
    setCanvasSize();
    initParticles();
    animateParticles();
});
