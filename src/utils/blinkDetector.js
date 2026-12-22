/**
 * State machine for reliable blink detection.
 * States: OPEN | CLOSING | CLOSED | UNCERTAIN
 */
export class BlinkDetector {
  constructor({
    threshold = 0.21,
    minClosureMs = 80,
    maxClosureMs = 600,
  } = {}) {
    this.threshold = threshold;
    this.minClosureMs = minClosureMs;
    this.maxClosureMs = maxClosureMs;

    this.state = "UNCERTAIN";
    this.closedStartTime = null;
    this.blinkTimestamps = [];
    this.totalBlinks = 0;
    this.longClosures = 0;
    this.validFrames = 0;
  }

  setThreshold(newThreshold) {
    if (typeof newThreshold === "number" && newThreshold > 0.08 && newThreshold < 0.45) {
      this.threshold = newThreshold;
    }
  }

  reset() {
    this.state = "UNCERTAIN";
    this.closedStartTime = null;
    this.blinkTimestamps = [];
    this.totalBlinks = 0;
    this.longClosures = 0;
    this.validFrames = 0;
  }

  /**
   * Process a single smoothed EAR reading at timestamp `now` (ms).
   */
  update(ear, now) {
    if (ear === null || typeof ear !== "number") {
      this.state = "UNCERTAIN";
      this.closedStartTime = null;
      return this.getSnapshot(now);
    }

    this.validFrames += 1;
    const isBelowThreshold = ear < this.threshold;
    const isClosingBand = ear >= this.threshold && ear < this.threshold * 1.12;

    if (this.state === "UNCERTAIN") {
      this.state = isBelowThreshold ? "CLOSED" : "OPEN";
      this.closedStartTime = isBelowThreshold ? now : null;
      return this.getSnapshot(now);
    }

    if (this.state === "OPEN") {
      if (isBelowThreshold) {
        this.state = "CLOSED";
        this.closedStartTime = now;
      } else if (isClosingBand) {
        this.state = "CLOSING";
      }
    } else if (this.state === "CLOSING") {
      if (isBelowThreshold) {
        this.state = "CLOSED";
        this.closedStartTime = now;
      } else if (!isClosingBand) {
        this.state = "OPEN";
      }
    } else if (this.state === "CLOSED") {
      if (!isBelowThreshold) {
        const duration = this.closedStartTime ? now - this.closedStartTime : 0;
        if (duration >= this.minClosureMs && duration <= this.maxClosureMs) {
          this.totalBlinks += 1;
          this.blinkTimestamps.push(now);
        } else if (duration > this.maxClosureMs) {
          this.longClosures += 1;
        }
        this.closedStartTime = null;
        this.state = "OPEN";
      }
    }

    return this.getSnapshot(now);
  }

  /**
   * Returns current blink stats and approximate blinks per minute
   * over the most recent 60-second rolling window.
   */
  getSnapshot(now) {
    const windowMs = 60_000;
    this.blinkTimestamps = this.blinkTimestamps.filter((t) => now - t <= windowMs);

    return {
      eyeState: this.state,
      blinkCount: this.totalBlinks,
      blinkRatePerMin: this.blinkTimestamps.length,
      longClosures: this.longClosures,
      threshold: this.threshold,
    };
  }
}