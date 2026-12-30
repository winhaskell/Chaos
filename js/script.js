document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('lorenzCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const stepCounter = document.getElementById('stepCounter');

  // 洛伦兹经典大气对流方程参数
  const sigma = 10;
  const rho = 28;
  const beta = 8 / 3;
  const dt = 0.006;

  let p1, p2, steps, animId;

  // 初始化两条初始位置仅相差 0.0001 的轨迹
  function initSimulation() {
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    p1 = { x: 0.1, y: 0, z: 0, prevX: null, prevY: null, color: '#38bdf8' };      // 冰蓝色轨迹
    p2 = { x: 0.1001, y: 0, z: 0, prevX: null, prevY: null, color: '#fbbf24' };   // 琥珀金轨迹（仅差 0.0001）
    steps = 0;

    // 绘制左上角图例说明
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('● 轨迹 A（初始 X = 0.1000）', 20, 28);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('● 轨迹 B（初始 X = 0.1001 · 仅差万分之一）', 20, 50);
  }

  // 计算下一步空间坐标并映射到二维画布
  function updateAndDraw(point) {
    const dx = sigma * (point.y - point.x) * dt;
    const dy = (point.x * (rho - point.z) - point.y) * dt;
    const dz = (point.x * point.y - beta * point.z) * dt;

    point.x += dx;
    point.y += dy;
    point.z += dz;

    // 将三维 (x, z) 投影到画布中心，形成经典的蝴蝶双翼视角
    const scale = 11.5;
    const canvasX = canvas.width / 2 + point.x * scale;
    const canvasY = canvas.height - 25 - point.z * (scale * 0.72);

    if (point.prevX !== null && point.prevY !== null) {
      ctx.beginPath();
      ctx.moveTo(point.prevX, point.prevY);
      ctx.lineTo(canvasX, canvasY);
      ctx.strokeStyle = point.color;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.85;
      ctx.stroke();
    }

    point.prevX = canvasX;
    point.prevY = canvasY;
  }

  function animate() {
    // 每帧连续演算 4 步，让蝴蝶轮廓流畅展开
    for (let i = 0; i < 4; i++) {
      updateAndDraw(p1);
      updateAndDraw(p2);
      steps++;
    }

    if (stepCounter) {
      stepCounter.textContent = `演化步数：${steps} 步`;
    }

    // 运行到 6000 步后自动停止，保留完整蝴蝶图形
    if (steps < 6000) {
      animId = requestAnimationFrame(animate);
    }
  }

  document.getElementById('btnReset')?.addEventListener('click', () => {
    cancelAnimationFrame(animId);
    initSimulation();
    animate();
  });

  document.getElementById('btnClear')?.addEventListener('click', () => {
    cancelAnimationFrame(animId);
    initSimulation();
    if (stepCounter) stepCounter.textContent = '演化步数：0 步（已暂停）';
  });

  // 启动动画
  initSimulation();
  animate();
});
