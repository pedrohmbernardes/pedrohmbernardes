document.addEventListener("DOMContentLoaded", () => {
    // 1. Navegação Suave com Offset para Header Sticky
    const header = document.querySelector(".header");
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener("click", function(e) {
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

    // 2. Estado Ativo na Navegação com IntersectionObserver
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
                    
                    navLinks.forEach(link => {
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
        navLinks.forEach(link => {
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
