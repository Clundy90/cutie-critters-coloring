/** Canvas primitives for drawing stamps and sticker artwork. */
import type { ShapeType, StickerType } from "../types";

// Draw a selected geometric stamp using the current brush color and size.
export const drawShape = (
  ctx: CanvasRenderingContext2D,
  type: ShapeType,
  x: number,
  y: number,
  size: number,
  color: string,
  filled: boolean,
) => {
  const radius = size / 2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, size * 0.12);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();

  if (type === "circle") {
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  } else if (type === "square") {
    ctx.roundRect(x - radius, y - radius, size, size, Math.max(3, size * 0.12));
  } else if (type === "triangle") {
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y + radius);
    ctx.lineTo(x - radius, y + radius);
    ctx.closePath();
  } else if (type === "star") {
    for (let index = 0; index < 10; index++) {
      const pointRadius = index % 2 ? radius * 0.43 : radius;
      const angle = -Math.PI / 2 + (index * Math.PI) / 5;
      const px = x + Math.cos(angle) * pointRadius;
      const py = y + Math.sin(angle) * pointRadius;
      if (index) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
  } else if (type === "heart") {
    ctx.moveTo(x, y + radius);
    ctx.bezierCurveTo(
      x - radius * 1.35,
      y + radius * 0.2,
      x - radius,
      y - radius,
      x,
      y - radius * 0.35,
    );
    ctx.bezierCurveTo(
      x + radius,
      y - radius,
      x + radius * 1.35,
      y + radius * 0.2,
      x,
      y + radius,
    );
    ctx.closePath();
  } else {
    ctx.moveTo(x - radius, y + radius * 0.45);
    ctx.bezierCurveTo(
      x - radius * 1.1,
      y - radius * 0.15,
      x - radius * 0.5,
      y - radius * 0.45,
      x - radius * 0.18,
      y - radius * 0.25,
    );
    ctx.bezierCurveTo(
      x,
      y - radius,
      x + radius * 0.8,
      y - radius * 0.75,
      x + radius * 0.67,
      y - radius * 0.15,
    );
    ctx.bezierCurveTo(
      x + radius * 1.2,
      y,
      x + radius,
      y + radius * 0.55,
      x + radius * 0.48,
      y + radius * 0.55,
    );
    ctx.lineTo(x - radius, y + radius * 0.55);
    ctx.closePath();
  }

  if (filled) ctx.fill();
  else ctx.stroke();
  ctx.restore();
};

// Render the selected decorative sticker at a canvas point.
export const drawSticker = (
  ctx: CanvasRenderingContext2D,
  type: StickerType,
  x: number,
  y: number,
  size: number,
  color: string,
) => {
  const s = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = "#5B5361";
  ctx.lineWidth = 3 / s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const finish = () => {
    ctx.fill();
    ctx.stroke();
  };
  const circle = (cx: number, cy: number, radius: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    finish();
  };

  if (type === "poop") {
    ctx.font = `${44}px "Arial", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("💩", 0, 1);
  } else if (type === "star" || type === "sparkle") {
    const points = type === "star" ? 5 : 4;
    ctx.beginPath();
    for (let index = 0; index < points * 2; index++) {
      const radius = index % 2 ? (type === "star" ? 10 : 6) : 22;
      const angle = -Math.PI / 2 + (index * Math.PI) / points;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (index) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    finish();
  } else if (type === "heart") {
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-30, 2, -20, -22, 0, -8);
    ctx.bezierCurveTo(20, -22, 30, 2, 0, 20);
    finish();
  } else if (type === "bow") {
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.bezierCurveTo(-28, -25, -30, 22, -4, 7);
    ctx.closePath();
    finish();
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.bezierCurveTo(28, -25, 30, 22, 4, 7);
    ctx.closePath();
    finish();
    circle(0, 1, 7);
  } else if (type === "crown") {
    ctx.beginPath();
    ctx.moveTo(-23, 17);
    ctx.lineTo(-20, -15);
    ctx.lineTo(-8, -3);
    ctx.lineTo(0, -20);
    ctx.lineTo(9, -3);
    ctx.lineTo(21, -15);
    ctx.lineTo(23, 17);
    ctx.closePath();
    finish();
  } else if (type === "flower") {
    for (let index = 0; index < 6; index++) {
      const angle = (index * Math.PI) / 3;
      circle(Math.cos(angle) * 14, Math.sin(angle) * 14, 9);
    }
    ctx.fillStyle = "#F8D878";
    circle(0, 0, 8);
  } else if (type === "paw") {
    ctx.save();
    ctx.scale(1.1, 0.9);
    circle(0, 9, 14);
    ctx.restore();
    circle(-17, -9, 7);
    circle(-6, -17, 7);
    circle(7, -17, 7);
    circle(18, -8, 7);
  } else {
    ctx.fillStyle = "#FFF2D7";
    circle(0, 0, 23);
    ctx.fillStyle = "#5B5361";
    circle(-8, -3, 2.5);
    circle(8, -3, 2.5);
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(0, 15, 8, 8);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    circle(-14, 7, 4);
    circle(14, 7, 4);
  }
  ctx.restore();
};
