import {
  AdditiveBlending,
  CanvasTexture,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
} from "three";

type RadialStop = [offset: number, color: string];

export function makeRadialTexture(stops: RadialStop[], size = 160) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is unavailable");
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createGlowSprite(
  stops: RadialStop[],
  scale: number,
  opacity = 1,
) {
  const texture = makeRadialTexture(stops);
  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    opacity,
  });
  const sprite = new Sprite(material);
  sprite.scale.setScalar(scale);
  return sprite;
}

type LabelOptions = {
  height?: number;
  theme?: "dark" | "light";
  color?: string;
  background?: string;
  border?: string;
};

export function createLabelSprite(text: string, options: LabelOptions = {}) {
  const height = options.height ?? 0.34;
  const theme = options.theme ?? "dark";
  const fontSize = 46;
  const padX = 30;
  const canvasHeight = 104;
  const font = `600 ${fontSize}px "Manrope Variable", "DM Sans Variable", system-ui, sans-serif`;

  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) throw new Error("2D canvas is unavailable");
  measure.font = font;
  const textWidth = measure.measureText(text).width;
  const canvasWidth = Math.ceil(textWidth + padX * 2);

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is unavailable");

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  context.fillStyle =
    options.background ??
    (theme === "dark" ? "rgba(5, 8, 13, 0.74)" : "rgba(18, 18, 14, 0.88)");
  const radius = canvasHeight / 2;
  context.beginPath();
  context.moveTo(radius, 0);
  context.arcTo(canvasWidth, 0, canvasWidth, canvasHeight, radius);
  context.arcTo(canvasWidth, canvasHeight, 0, canvasHeight, radius);
  context.arcTo(0, canvasHeight, 0, 0, radius);
  context.arcTo(0, 0, canvasWidth, 0, radius);
  context.closePath();
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle =
    options.border ??
    (theme === "dark" ? "rgba(237, 241, 247, 0.20)" : "rgba(242, 237, 225, 0.22)");
  context.stroke();

  context.font = font;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle =
    options.color ?? (theme === "dark" ? "#EDF1F7" : "#FFF7EC");
  context.fillText(text, canvasWidth / 2, canvasHeight / 2 + 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new Sprite(material);
  sprite.scale.set(
    (height * canvasWidth) / canvasHeight,
    height,
    1,
  );
  return sprite;
}
