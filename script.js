
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: 0, y: 0, radius: 150 };
        this.isRunning = true;
        this.particleCount = 1000;
        
        this.init();
        this.bindEvents();
    }

    init() {
        this.resizeCanvas();
        this.createParticles();
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(new Particle(this));
        }
    }

    bindEvents() {
        window.addEventListener('resize', () => this.resizeCanvas());
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        document.getElementById('reset').addEventListener('click', () => {
            this.createParticles();
        });

        document.getElementById('toggle').addEventListener('click', () => {
            this.isRunning = !this.isRunning;
            document.getElementById('toggle').textContent = this.isRunning ? 'Pause' : 'Play';
            if (this.isRunning) this.animate();
        });

        document.getElementById('particleCount').addEventListener('input', (e) => {
            this.particleCount = parseInt(e.target.value);
            document.getElementById('countValue').textContent = this.particleCount;
            this.createParticles();
        });
    }

    animate() {
        if (!this.isRunning) return;
        
        this.ctx.fillStyle = 'rgba(10, 10, 30, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Create connection lines between particles
        this.connectParticles();
        
        requestAnimationFrame(() => this.animate());
    }

    connectParticles() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    const opacity = 1 - (distance / 120);
                    this.ctx.strokeStyle = `rgba(100, 200, 255, ${opacity * 0.5})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }
}

class Particle {
    constructor(system) {
        this.system = system;
        this.x = Math.random() * system.canvas.width;
        this.y = Math.random() * system.canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        this.color = this.getRandomColor();
    }

    getRandomColor() {
        const colors = [
            `hsl(${Math.random() * 60 + 180}, 100%, 70%)`, // Blue-Cyan
            `hsl(${Math.random() * 60 + 280}, 100%, 70%)`, // Purple-Magenta
            `hsl(${Math.random() * 60 + 320}, 100%, 70%)`, // Pink-Red
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        // Calculate distance from mouse
        const dx = this.system.mouse.x - this.x;
        const dy = this.system.mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Repel particles from mouse
        if (distance < this.system.mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (this.system.mouse.radius - distance) / this.system.mouse.radius;
            const directionX = forceDirectionX * force * this.density * 0.5;
            const directionY = forceDirectionY * force * this.density * 0.5;
            
            this.x -= directionX;
            this.y -= directionY;
        } else {
            // Return to original position
            if (this.x !== this.baseX) {
                const dx = this.x - this.baseX;
                this.x -= dx / 20;
            }
            if (this.y !== this.baseY) {
                const dy = this.y - this.baseY;
                this.y -= dy / 20;
            }
        }
    }

    draw() {
        this.system.ctx.fillStyle = this.color;
        this.system.ctx.beginPath();
        this.system.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        this.system.ctx.closePath();
        this.system.ctx.fill();
        
        // Add glow effect
        this.system.ctx.shadowColor = this.color;
        this.system.ctx.shadowBlur = 15;
        this.system.ctx.fill();
        this.system.ctx.shadowBlur = 0;
    }
}

// Initialize the system when page loads
window.addEventListener('load', () => {
    new ParticleSystem();
});
