import React, { useEffect, useRef } from 'react';

export const AuthAnimation = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    // Track resizing
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Node definition (representing logistics hubs)
    const nodes = [];
    const numNodes = 12;
    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 3 + 2,
        color: Math.random() > 0.5 ? 'rgba(59, 130, 246, 0.4)' : 'rgba(16, 185, 129, 0.4)',
      });
    }

    // Active logistics paths (connecting nodes)
    const paths = [];
    for (let i = 0; i < numNodes; i++) {
      for (let j = i + 1; j < numNodes; j++) {
        if (Math.random() > 0.75) {
          paths.push({
            startIdx: i,
            endIdx: j,
            progress: Math.random(),
            speed: Math.random() * 0.003 + 0.001,
            color: Math.random() > 0.5 ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
          });
        }
      }
    }

    // Animation Loop
    const draw = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle background grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Update and draw nodes
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        // Boundary collisions
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Draw node
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.fill();

        // Node outer glow
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = node.color.replace('0.4', '0.08');
        ctx.fill();
      });

      // 3. Update and draw connection paths & glowing delivery particles
      paths.forEach((path) => {
        const start = nodes[path.startIdx];
        const end = nodes[path.endIdx];

        // Draw connection lines
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = path.color;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Animate route progress particle (truck/delivery)
        path.progress += path.speed;
        if (path.progress > 1) {
          path.progress = 0;
        }

        // Calculate particle position
        const px = start.x + (end.x - start.x) * path.progress;
        const py = start.y + (end.y - start.y) * path.progress;

        // Draw active route packet (glowing dot)
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = path.color.includes('130') ? 'rgba(96, 165, 250, 0.85)' : 'rgba(52, 211, 153, 0.85)';
        ctx.fill();

        // Draw particle trail glow
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fillStyle = path.color.includes('130') ? 'rgba(96, 165, 250, 0.2)' : 'rgba(52, 211, 153, 0.2)';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};
