// ==============================
// MATRIX CYBER EFFECT (IMPROVED)
// ==============================

const canvas = document.getElementById("matrix");

if (canvas) {
    const ctx = canvas.getContext("2d");

    const chars = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ$#@%&";
    const fontSize = 16;

    let columns;
    let drops = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        columns = Math.floor(canvas.width / fontSize);
        drops = Array(columns).fill(1);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function draw() {
        ctx.fillStyle = "rgba(10, 15, 25, 0.08)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, "#00D1FF");
        gradient.addColorStop(1, "#00ff9f");

        ctx.fillStyle = gradient;
        ctx.font = fontSize + "px monospace";

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];

            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }

            drops[i]++;
        }
    }

    let lastTime = 0;
    const fps = 30;
    const interval = 1000 / fps;

    function animate(time) {
        requestAnimationFrame(animate);

        if (time - lastTime < interval) return;

        lastTime = time;
        draw();
    }

    animate();
}

// ==============================
// THREE JS - PRODUK PARTICLES
// ==============================

const canvasThree = document.getElementById("three-produk");

if (canvasThree) {

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    const renderer = new THREE.WebGLRenderer({
        canvas: canvasThree,
        alpha: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 600;

    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(posArray, 3)
    );

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0x00d1ff
    });

    const particlesMesh = new THREE.Points(
        particlesGeometry,
        particlesMaterial
    );

    scene.add(particlesMesh);

    camera.position.z = 3;

    function animateParticles() {
        requestAnimationFrame(animateParticles);

        particlesMesh.rotation.y += 0.001;
        particlesMesh.rotation.x += 0.0005;

        renderer.render(scene, camera);
    }

    animateParticles();

    // RESPONSIVE FIX
    window.addEventListener("resize", () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
    });
}