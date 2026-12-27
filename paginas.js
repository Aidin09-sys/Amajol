
/* =====================================
   AMAJOL - EFECTOS DE PAGINAS
===================================== */

const snowContainer = document.getElementById("snowContainer");

function createSnowflake() {
    if (!snowContainer) return;

    const snow = document.createElement("span");

    snow.className = "snowflake";
    snow.textContent = Math.random() > 0.5 ? "❄" : "❅";

    snow.style.left = Math.random() * 100 + "%";
    snow.style.fontSize = (9 + Math.random() * 17) + "px";
    snow.style.animationDuration = (7 + Math.random() * 9) + "s";
    snow.style.opacity = 0.4 + Math.random() * 0.6;

    snowContainer.appendChild(snow);

    setTimeout(() => {
        snow.remove();
    }, 17000);
}

function startChristmasSnow() {
    if (!snowContainer) return;

    for (let i = 0; i < 25; i++) {
        setTimeout(createSnowflake, i * 180);
    }

    setInterval(createSnowflake, 450);
}

document.addEventListener("DOMContentLoaded", () => {
    startChristmasSnow();

    // Efecto de aparición de las tarjetas
    const cards = document.querySelectorAll(
        ".nosotros-card, .contacto-card"
    );

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        cards.forEach(card => observer.observe(card));
    } else {
        cards.forEach(card => card.classList.add("visible"));
    }
});
