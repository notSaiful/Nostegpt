class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        
        this.player = null;
        this.zombieSpawner = null;
        this.bullets = [];
        this.particleSystem = new ParticleSystem();
        
        this.score = 0;
        this.gameRunning = false;
        this.gameOver = false;
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseDown = false;
        
        this.setupEventListeners();
        this.showStartScreen();
    }
    
    setupCanvas() {
        const maxWidth = window.innerWidth - 40;
        const maxHeight = window.innerHeight - 40;
        const aspectRatio = 16 / 9;
        
        let width = maxWidth;
        let height = width / aspectRatio;
        
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        this.canvas.width = Math.min(1200, width);
        this.canvas.height = Math.min(675, height);
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });
        
        this.canvas.addEventListener('mousedown', () => {
            this.mouseDown = true;
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.mouseDown = false;
        });
        
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        window.addEventListener('resize', () => {
            if (!this.gameRunning) {
                this.setupCanvas();
            }
        });
    }
    
    showStartScreen() {
        document.getElementById('start-screen').classList.remove('hidden');
        document.getElementById('game-over').classList.add('hidden');
    }
    
    hideStartScreen() {
        document.getElementById('start-screen').classList.add('hidden');
    }
    
    startGame() {
        this.hideStartScreen();
        this.player = new Player(this.canvas.width / 2, this.canvas.height / 2);
        this.zombieSpawner = new ZombieSpawner(this.canvas);
        this.zombieSpawner.startWave();
        this.bullets = [];
        this.particleSystem = new ParticleSystem();
        this.score = 0;
        this.gameRunning = true;
        this.gameOver = false;
        
        this.updateUI();
        this.gameLoop();
    }
    
    restartGame() {
        document.getElementById('game-over').classList.add('hidden');
        this.startGame();
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.update();
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        if (this.gameOver) return;
        
        this.player.update(this.canvas, this.mouseX, this.mouseY);
        
        if (this.mouseDown && this.player.shoot()) {
            const bullet = new Bullet(
                this.player.x + Math.cos(this.player.angle) * 20,
                this.player.y + Math.sin(this.player.angle) * 20,
                this.player.angle
            );
            this.bullets.push(bullet);
        }
        
        this.bullets.forEach((bullet, bulletIndex) => {
            bullet.update();
            
            if (bullet.isExpired(this.canvas)) {
                this.bullets.splice(bulletIndex, 1);
                return;
            }
            
            this.zombieSpawner.zombies.forEach((zombie, zombieIndex) => {
                const dx = bullet.x - zombie.x;
                const dy = bullet.y - zombie.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < bullet.radius + zombie.radius) {
                    this.particleSystem.createExplosion(bullet.x, bullet.y, '#44ff44', 8);
                    this.bullets.splice(bulletIndex, 1);
                    
                    if (zombie.takeDamage(bullet.damage)) {
                        this.particleSystem.createExplosion(zombie.x, zombie.y, '#44ff44', 15);
                        this.zombieSpawner.removeZombie(zombieIndex);
                        this.score += 10;
                        this.updateUI();
                    }
                }
            });
        });
        
        this.zombieSpawner.update(this.player.x, this.player.y);
        
        this.zombieSpawner.zombies.forEach(zombie => {
            const dx = this.player.x - zombie.x;
            const dy = this.player.y - zombie.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.player.radius + zombie.radius) {
                if (zombie.canAttack()) {
                    const damage = zombie.attack();
                    this.player.takeDamage(damage);
                    this.particleSystem.createExplosion(this.player.x, this.player.y, '#ff4444', 10);
                    this.updateUI();
                    
                    if (this.player.health <= 0) {
                        this.endGame();
                    }
                }
            }
        });
        
        if (this.zombieSpawner.waveComplete) {
            this.zombieSpawner.nextWave();
            this.score += 50;
            this.updateUI();
        }
        
        this.particleSystem.update();
    }
    
    draw() {
        this.ctx.fillStyle = '#0f0f1e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
        this.ctx.lineWidth = 1;
        const gridSize = 50;
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
        
        this.particleSystem.draw(this.ctx);
        this.bullets.forEach(bullet => bullet.draw(this.ctx));
        this.zombieSpawner.draw(this.ctx);
        this.player.draw(this.ctx);
        
        this.ctx.strokeStyle = 'rgba(255, 68, 68, 0.3)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.player.x, this.player.y);
        this.ctx.lineTo(this.mouseX, this.mouseY);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('wave').textContent = this.zombieSpawner.wave;
        
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        document.getElementById('health-fill').style.width = healthPercent + '%';
    }
    
    endGame() {
        this.gameOver = true;
        this.gameRunning = false;
        
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-wave').textContent = this.zombieSpawner.wave;
        document.getElementById('game-over').classList.remove('hidden');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
