/**
 * MediaPipe Face Landmarker eye landmark indices
 * Ordered as [P1, P2, P3, P4, P5, P6] for Eye Aspect Ratio (EAR):
 * - P1, P4: Horizontal eye corners
 * - P2, P6 and P3, P5: Upper & lower eyelid vertical pairs
 */
export const LEFT_EYE_INDICES = [33, 160, 158, 133, 153, 144];
export const RIGHT_EYE_INDICES = [362, 385, 387, 263, 373, 380];

/**
 * Draws detected eye landmark points on the overlay canvas.
 * Mirrors X-coordinate so dots match the mirrored CSS video preview.
 */
export function drawEyeLandmarks(ctx, landmarks, width, height) {
  ctx.clearRect(0, 0, width, height);

  if (!landmarks || landmarks.length === 0) return;

  const drawPoints = (indices, color) => {
    ctx.fillStyle = color;
    for (const idx of indices) {
      const point = landmarks[idx];
      if (!point) continue;

      // Mirror X coordinate to match `transform: scaleX(-1)` on <video>
      const x = (1 - point.x) * width;
      const y = point.y * height;

      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  drawPoints(LEFT_EYE_INDICES, "#10b981");
  drawPoints(RIGHT_EYE_INDICES, "#10b981");
}