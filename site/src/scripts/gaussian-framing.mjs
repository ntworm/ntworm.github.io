/**
 * Puts the subject of a capture in the middle of the area its text leaves free.
 *
 * The camera orbits the subject itself, and the projection is shifted (as with
 * a shift lens) so that point lands where the page wants it. All rectangles
 * are in viewport pixels, as `getBoundingClientRect` returns them.
 */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// World position of the middle of each subject, measured on the captures.
export const GAUSSIAN_SUBJECTS = Object.freeze({
  'hero-right': Object.freeze([-0.18, -0.1, 0.1]), // Luzo and Breno, sitting
  'section-left': Object.freeze([-0.04, -0.15, 0.04]), // the car
});

const FREE_WIDTH = 1070;
const FREE_HEIGHT = 806;

/** The free area beside the copy: its centre and how large the subject can be. */
export function gaussianFrame({ placement, copy, viewportWidth, viewportHeight, navHeight = 64 }) {
  const textOnRight = placement === 'section-left';
  const left = textOnRight ? 0 : copy.right;
  const right = textOnRight ? copy.left : viewportWidth;
  const visibleHeight = Math.max(1, viewportHeight - navHeight);
  // Beside a text shorter than the screen the subject sits at the middle of the
  // text. Beside a longer one it stays in the middle of the screen as it scrolls.
  const reach = Math.min(visibleHeight, copy.bottom - copy.top) / 2;
  const y = clamp(navHeight + visibleHeight / 2, copy.top + reach, copy.bottom - reach);
  return {
    x: (left + right) / 2,
    y,
    zoom: clamp(Math.min((right - left) / FREE_WIDTH, visibleHeight / FREE_HEIGHT), 0.6, 1.6),
  };
}

/** Projection offset, in clip units, that moves the canvas centre to the target. */
export function gaussianLensShift({ x, y, canvas }) {
  return {
    x: (2 * (x - (canvas.left + canvas.width / 2))) / Math.max(1, canvas.width),
    y: (-2 * (y - (canvas.top + canvas.height / 2))) / Math.max(1, canvas.height),
  };
}

/** The part of the canvas on screen, in canvas pixels from the bottom left. The
    canvas is several times larger than the window, and the rest is not drawn. */
export function gaussianVisibleArea({ canvas, viewportWidth, viewportHeight, pixelWidth, pixelHeight, margin = 0.15 }) {
  const toX = pixelWidth / Math.max(1, canvas.width);
  const toY = pixelHeight / Math.max(1, canvas.height);
  const marginY = viewportHeight * margin;
  const left = clamp(Math.floor(-canvas.left * toX), 0, pixelWidth);
  const right = clamp(Math.ceil((viewportWidth - canvas.left) * toX), left, pixelWidth);
  const top = clamp(Math.floor((-marginY - canvas.top) * toY), 0, pixelHeight);
  const bottom = clamp(Math.ceil((viewportHeight + marginY - canvas.top) * toY), top, pixelHeight);
  return [left, pixelHeight - bottom, right - left, bottom - top];
}
