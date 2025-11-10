class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.speed = 4;
        this.health = 100;
        this.maxHealth = 100;
        this.angle = 0;
        this.shootCooldown = 0;
        this.shootDelay = 15;
        
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false
        };
        
        this.setupControls();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) {
                this.keys[key] = true;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key in this.keys) {
                this.keys[key] = false;
            }
        });
    }
    
    update(canvas, mouseX, mouseY) {
        let dx = 0;
        let dy = 0;
        
        if (this.keys.w) dy -= 1;
        if (this.keys.s) dy += 1;
        if (this.keys.a) dx -= 1;
        if (this.keys.d) dx += 1;
        
        if (dx !== 0 || dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
            
            this.x += dx * this.speed;
            this.y += dy * this.speed;
        }
        
        this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));
        
        this.angle = Math.atan2(mouseY - this.y, mouseX - this.x);
        
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
    }
    
    shoot() {
        if (this.shootCooldown === 0) {
            this.shootCooldown = this.shootDelay;
            return true;
        }
        return false;
    }
    
    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        ctx.fillStyle = '#4488ff';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#88bbff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(this.radius - 5, 0);
        ctx.lineTo(this.radius + 8, -5);
        ctx.lineTo(this.radius + 8, 5);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
        
        ctx.fillStyle = '#88bbff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius - 5, 0, Math.PI * 2);
        ctx.fill();
    }
}
