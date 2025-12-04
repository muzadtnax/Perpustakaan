/////////////////////////
///Ini untuk form login//
/////////////////////////

// Elemen karakter
const face = document.querySelector('.face');
const mouth = document.querySelector('.mouth');
const eyes = document.querySelector('.eyes');
const hands = document.querySelectorAll('.hand');
const blushes = document.querySelectorAll('.blush');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');

// VARIABEL UNTUK SMOOTH EYE TRACKING
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

// Update mouse position
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Smooth eye tracking function - DIPERBAIKI FULL MOVEMENT
function updateEyeTracking() {
    if (!passwordInput.matches(':focus')) {
        const eyeElements = document.querySelectorAll('.eye');

        eyeElements.forEach(eye => {
            const eyeRect = eye.getBoundingClientRect();
            const eyeCenterX = eyeRect.left + eyeRect.width / 2;
            const eyeCenterY = eyeRect.top + eyeRect.height / 2;

            // Calculate direction to mouse
            const deltaX = mouseX - eyeCenterX;
            const deltaY = mouseY - eyeCenterY;

            // Normalize the direction
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const normalizedX = deltaX / distance;
            const normalizedY = deltaY / distance;

            // MAX MOVEMENT DIPERBESAR - biar bisa ngikutin full
            const maxMovement = 7; // Diperbesar dari 4 jadi 7
            const movementDistance = Math.min(maxMovement, distance / 15); // Divisor diperkecil

            const targetX = normalizedX * movementDistance;
            const targetY = normalizedY * movementDistance;

            // Smooth interpolation
            const pupil = eye.querySelector('.pupil');
            const currentTransform = pupil.style.transform.match(/translate\(([^,]+)px, ([^)]+)px\)/);
            let currentX = 0, currentY = 0;

            if (currentTransform) {
                currentX = parseFloat(currentTransform[1]);
                currentY = parseFloat(currentTransform[2]);
            }

            // Smooth movement dengan easing yang lebih cepat
            const smoothX = currentX + (targetX - currentX) * 0.4;
            const smoothY = currentY + (targetY - currentY) * 0.4;

            pupil.style.transform = `translate(${smoothX}px, ${smoothY}px)`;
        });

        // Gerakan kepala yang lebih halus
        const faceRect = face.getBoundingClientRect();
        const faceCenterX = faceRect.left + faceRect.width / 2;
        const faceCenterY = faceRect.top + faceRect.height / 2;

        const headX = (mouseX - faceCenterX) / 100; // Diperkecil lagi
        const headY = (mouseY - faceCenterY) / 100;

        const currentTransform = face.style.transform.match(/translate\(([^,]+)px, ([^)]+)px\)/);
        let currentHeadX = 0, currentHeadY = 0;

        if (currentTransform) {
            currentHeadX = parseFloat(currentTransform[1]);
            currentHeadY = parseFloat(currentTransform[2]);
        }

        const smoothHeadX = currentHeadX + (headX - currentHeadX) * 0.05; // Diperlambat
        const smoothHeadY = currentHeadY + (headY - currentHeadY) * 0.05;

        face.style.transform = `translate(${smoothHeadX}px, ${smoothHeadY}px)`;
    }

    requestAnimationFrame(updateEyeTracking);
}

// Start eye tracking animation
updateEyeTracking();

// Ekspresi saat fokus username
usernameInput.addEventListener('focus', () => {
    // Ekspresi terkejut
    mouth.classList.add('surprised');
    blushes.forEach(blush => blush.classList.add('active'));

    // Mata sedikit membesar
    const eyeElements = document.querySelectorAll('.eye');
    eyeElements.forEach(eye => {
        eye.style.width = '26px';
        eye.style.height = '26px';
    });
});

usernameInput.addEventListener('blur', () => {
    // Kembali ke normal
    mouth.classList.remove('surprised');
    blushes.forEach(blush => blush.classList.remove('active'));
    const eyeElements = document.querySelectorAll('.eye');
    eyeElements.forEach(eye => {
        eye.style.width = '24px';
        eye.style.height = '24px';
    });
});

// Ekspresi saat fokus password
passwordInput.addEventListener('focus', () => {
    // Tutup mata dengan tangan
    setTimeout(() => {
        hands.forEach(hand => hand.classList.add('covering'));
        eyes.classList.add('hidden');
    }, 100);

    // Mulut normal
    mouth.classList.remove('surprised');
    blushes.forEach(blush => blush.classList.remove('active'));
});

passwordInput.addEventListener('blur', () => {
    // Buka mata kembali
    hands.forEach(hand => hand.classList.remove('covering'));
    setTimeout(() => {
        eyes.classList.remove('hidden');
    }, 300);
});

// Kedip mata setiap 4 detik
setInterval(() => {
    if (!passwordInput.matches(':focus')) {
        const eyeElements = document.querySelectorAll('.eye');
        eyeElements.forEach(eye => {
            eye.style.height = '3px';
            setTimeout(() => {
                eye.style.height = '24px';
            }, 150);
        });
    }
}, 4000);

// Floating particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 4) + 's';
        particlesContainer.appendChild(particle);
    }
}

createParticles();



//==============================Fungsiaonal login==========================

// =========================
// LOGIN API URL
// =========================
const API_URL = "http://localhost:8080/login/perpustakaan";
console.log("Login API_URL set to:", API_URL);
    
// =========================
// EVENT LISTENER LOGIN FORM
// =========================
document.getElementById("loginForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    console.log("Functional login event listener triggered");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    console.log("Username entered:", username, "Password length:", password.length);

    try {
        console.log("Attempting to fetch from API (GET):", API_URL);

        // ========== HANYA GET ==========
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        console.log("Fetch response status:", response.status);
        const responseText = await response.text();
        console.log("Raw response body:", responseText);

        if (!response.ok) {
            console.log("Failed to fetch API data (status:", response.status, ")");
            alert("Gagal mengambil data dari API");
            return;
        }

        let users;
        try {
            users = JSON.parse(responseText);
        } catch(err) {
            console.error("JSON parsing error:", err);
            alert("Format data dari API tidak valid");
            return;
        }

        console.log("Parsed users:", users);

        // VALIDASI USERNAME & PASSWORD
        const user = users.find(u => u.username === username && u.password === password);

        if (!user) {
            console.log("Credentials invalid");
            alert("Username atau password salah");
            return;
        }

        console.log("User found, login success");
        localStorage.setItem("token", user.token ?? "authenticated");
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Network or runtime error:", error);
        alert("Terjadi kesalahan jaringan");
    }
});
