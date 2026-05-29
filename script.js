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
});
