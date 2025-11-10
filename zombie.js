class Zombie {
    constructor(x, y, speed = 1) {
        this.x = x;
        this.y = y;
        this.radius = 12;
        this.speed = speed;
        this.health = 3;
        this.maxHealth = 3;
        this.damage = 10;
        this.attackCooldown = 0;
        this.attackDelay = 60;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.05;
    }
    
    update(playerX, playerY) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            this.x += (dx / distance) * this.speed;
            this.y += (dy / distance) * this.speed;
        }
        
        this.wobble += this.wobbleSpeed;
        
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
    }
    
    canAttack() {
        return this.attackCooldown === 0;
    }
    
    attack() {
        this.attackCooldown = this.attackDelay;
        return this.damage;
    }
    
    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }
    
    draw(ctx) {
        const wobbleOffset = Math.sin(this.wobble) * 2;
        
        ctx.fillStyle = '#44ff44';
        ctx.beginPath();
        ctx.arc(this.x, this.y + wobbleOffset, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#88ff88';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#22aa22';
        ctx.beginPath();
        ctx.arc(this.x, this.y + wobbleOffset, this.radius - 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 3 + wobbleOffset, 2, 0, Math.PI * 2);
        ctx.arc(this.x + 4, this.y - 3 + wobbleOffset, 2, 0, Math.PI * 2);
        ctx.fill();
        
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent < 1) {
            const barWidth = this.radius * 2;
            const barHeight = 3;
            const barX = this.x - this.radius;
            const barY = this.y - this.radius - 8;
            
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        }
    }
}

class ZombieSpawner {
    constructor(canvas) {
        this.canvas = canvas;
        this.zombies = [];
        this.wave = 1;
        this.zombiesPerWave = 5;
        this.zombiesSpawned = 0;
        this.spawnDelay = 120;
        this.spawnTimer = 0;
        this.waveComplete = false;
    }
    
    startWave() {
        this.zombiesSpawned = 0;
        this.waveComplete = false;
        this.spawnTimer = 0;
    }
    
    update(playerX, playerY) {
        if (!this.waveComplete && this.zombiesSpawned < this.zombiesPerWave) {
            this.spawnTimer++;
            if (this.spawnTimer >= this.spawnDelay) {
                this.spawnZombie();
                this.spawnTimer = 0;
            }
        }
        
        if (this.zombiesSpawned >= this.zombiesPerWave && this.zombies.length === 0) {
            this.waveComplete = true;
        }
        
        this.zombies.forEach(zombie => {
            zombie.update(playerX, playerY);
        });
    }
    
    spawnZombie() {
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        switch(side) {
            case 0:
                x = Math.random() * this.canvas.width;
                y = -20;
                break;
            case 1:
                x = this.canvas.width + 20;
                y = Math.random() * this.canvas.height;
                break;
            case 2:
                x = Math.random() * this.canvas.width;
                y = this.canvas.height + 20;
                break;
            case 3:
                x = -20;
                y = Math.random() * this.canvas.height;
                break;
        }
        
        const speed = 1 + (this.wave - 1) * 0.15;
        const zombie = new Zombie(x, y, speed);
        zombie.health += Math.floor((this.wave - 1) * 0.5);
        zombie.maxHealth = zombie.health;
        
        this.zombies.push(zombie);
        this.zombiesSpawned++;
    }
    
    nextWave() {
        this.wave++;
        this.zombiesPerWave = 5 + (this.wave - 1) * 2;
        this.spawnDelay = Math.max(30, 120 - (this.wave - 1) * 5);
        this.startWave();
    }
    
    removeZombie(index) {
        this.zombies.splice(index, 1);
    }
    
    draw(ctx) {
        this.zombies.forEach(zombie => {
            zombie.draw(ctx);
        });
    }
}
