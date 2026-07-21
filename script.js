document.addEventListener('DOMContentLoaded', () => {

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* =====================================================
       Mobile nav toggle
    ===================================================== */

    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('open');
                navMenu.classList.remove('open');
            });
        });
    }

    /* =====================================================
       Fullscreen toggle
    ===================================================== */

    const fullscreenToggle = document.getElementById('fullscreenToggle');
    const canFullscreen = document.documentElement.requestFullscreen && document.fullscreenEnabled;

    if (fullscreenToggle) {
        if (!canFullscreen) {
            fullscreenToggle.style.display = 'none';
        } else {
            fullscreenToggle.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                } else {
                    document.exitFullscreen();
                }
            });

            document.addEventListener('fullscreenchange', () => {
                const isFullscreen = !!document.fullscreenElement;
                fullscreenToggle.classList.toggle('is-fullscreen', isFullscreen);
                fullscreenToggle.setAttribute('aria-label', isFullscreen ? 'Keluar layar penuh' : 'Masuk layar penuh');
            });

            /* Browsers block requestFullscreen() without a user gesture —
               there is no way to enter fullscreen the instant the page loads.
               The closest allowed behavior: fire on the very first click/tap/
               keypress anywhere on the page, so it feels automatic. */
            const autoEnterFullscreen = () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                }
                document.removeEventListener('click', autoEnterFullscreen);
                document.removeEventListener('keydown', autoEnterFullscreen);
            };
            document.addEventListener('click', autoEnterFullscreen, { once: true });
            document.addEventListener('keydown', autoEnterFullscreen, { once: true });
        }
    }

    /* =====================================================
       Hero chat window — scripted conversation
    ===================================================== */

    const chatBody = document.getElementById('chatBody');

    const conversation = [
        { role: 'user', text: 'Bisa bantu rangkum laporan penjualan minggu ini?' },
        { role: 'ai', text: 'Tentu. Penjualan naik 18% dibanding minggu lalu, didorong kategori elektronik.' },
        { role: 'user', text: 'Buatkan draft email untuk tim marketing.' },
        { role: 'ai', text: 'Draft siap dikirim — sudah termasuk 3 poin utama dan rekomendasi tindak lanjut.' }
    ];

    function addBubble(role, text) {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${role}`;
        bubble.textContent = text;
        chatBody.appendChild(bubble);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function addTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.innerHTML = '<span></span><span></span><span></span>';
        chatBody.appendChild(indicator);
        chatBody.scrollTop = chatBody.scrollHeight;
        return indicator;
    }

    function runConversation() {
        if (!chatBody) return;

        chatBody.innerHTML = '';
        let delay = 400;
        const step = prefersReducedMotion ? 0 : 1100;

        conversation.forEach((msg) => {
            if (msg.role === 'ai') {
                setTimeout(() => {
                    const indicator = addTypingIndicator();
                    setTimeout(() => {
                        indicator.remove();
                        addBubble('ai', msg.text);
                    }, prefersReducedMotion ? 0 : 900);
                }, delay);
                delay += step + 900;
            } else {
                setTimeout(() => addBubble('user', msg.text), delay);
                delay += step;
            }
        });

        return delay;
    }

    if (chatBody) {
        let totalDuration = runConversation();
        if (!prefersReducedMotion) {
            setInterval(() => {
                runConversation();
            }, totalDuration + 2600);
        }
    }

    /* =====================================================
       Hero stat counters
    ===================================================== */

    const statValues = document.querySelectorAll('.hero-stat-value');

    function animateCount(el) {
        const target = parseInt(el.getAttribute('data-count'), 10) || 0;
        if (prefersReducedMotion) {
            el.textContent = target;
            return;
        }
        const duration = 1400;
        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    statValues.forEach(animateCount);

    /* =====================================================
       Dashboard bar chart — generated once
    ===================================================== */

    const dashChart = document.getElementById('dashChart');

    if (dashChart) {
        const heights = [42, 58, 38, 71, 55, 80, 62, 90, 68, 76, 84, 96];
        heights.forEach((h) => {
            const bar = document.createElement('span');
            bar.style.height = `${h}%`;
            bar.title = `${h}% kapasitas`;
            dashChart.appendChild(bar);
        });
    }

    /* =====================================================
       Premium desktop-only interactions
       (skipped on touch devices to avoid dead hover states)
    ===================================================== */

    const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isDesktopPointer && !prefersReducedMotion) {

        /* --- cursor-tracking spotlight on cards --- */
        document.querySelectorAll('.feature-card, .price-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mx', `${x}%`);
                card.style.setProperty('--my', `${y}%`);
            });
        });

        /* --- magnetic buttons --- */
        document.querySelectorAll('.btn-primary, .btn-secondary').forEach((btn) => {
            const lift = btn.classList.contains('btn-primary') ? -2 : 0;
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.18}px, ${lift + y * 0.35}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });

        /* --- parallax on hero glow orbs while scrolling --- */
        const orbs = document.querySelectorAll('.glow-orb');
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            orbs.forEach((orb, i) => {
                const speed = i === 0 ? 0.12 : 0.08;
                orb.style.transform = `translateY(${y * speed}px)`;
            });
        }, { passive: true });
    }

    /* =====================================================
       Scroll reveal (IntersectionObserver)
    ===================================================== */

    const revealTargets = document.querySelectorAll('.reveal, .feature-card-large, .dash-chart');

    if ('IntersectionObserver' in window && revealTargets.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        revealTargets.forEach((el) => observer.observe(el));
    } else {
        revealTargets.forEach((el) => el.classList.add('in-view'));
    }

    /* =====================================================
       Navbar shadow + scroll progress bar (rAF-throttled)
    ===================================================== */

    const navbar = document.querySelector('.navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    let scrollTicking = false;

    function updateOnScroll() {
        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 12);
        }
        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
            scrollProgress.style.width = `${progress}%`;
        }
        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(updateOnScroll);
            scrollTicking = true;
        }
    }, { passive: true });

    updateOnScroll();

});
