class Bullet {
    constructor(x, y, angle, speed = 8) {
        this.x = x;
        this.y = y;
        this.radius = 4;
        this.speed = speed;
        this.angle = angle;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.damage = 1;
        this.lifetime = 120;
        this.age = 0;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.age++;
    }
    
    isExpired(canvas) {
        return this.age >= this.lifetime ||
               this.x < -10 || this.x > canvas.width + 10 ||
               this.y < -10 || this.y > canvas.height + 10;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#ffff44';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#ffff88';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        const trailLength = 8;
        ctx.strokeStyle = 'rgba(255, 255, 68, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.vx * 0.5, this.y - this.vy * 0.5);
        ctx.stroke();
    }
}
