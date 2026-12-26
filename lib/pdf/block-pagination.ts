/** Typography pagination helpers for PDF layout (mm-based y positions). */

const MIN_LINES_ORPHAN = 2;
const MIN_LINES_WIDOW = 2;
export const MIN_LINES_AFTER_HEADING = 2;

export interface ParagraphBreakPlan {
  action: 'draw' | 'pageBreak';
  linesToDraw: number;
}

export function planParagraphBreak(
  currentY: number,
  lineH: number,
  textAreaBottom: number,
  totalLines: number,
  linesDrawn: number
): ParagraphBreakPlan {
  const remaining = totalLines - linesDrawn;
  const spaceLeft = textAreaBottom - currentY;
  const linesFit = Math.floor(spaceLeft / lineH);

  if (linesDrawn === 0) {
    if (totalLines <= MIN_LINES_ORPHAN) {
      if (totalLines * lineH > spaceLeft) {
        return { action: 'pageBreak', linesToDraw: 0 };
      }
      return { action: 'draw', linesToDraw: totalLines };
    }
    if (linesFit < MIN_LINES_ORPHAN) {
      return { action: 'pageBreak', linesToDraw: 0 };
    }
  }

  if (linesFit <= 0) {
    return { action: 'pageBreak', linesToDraw: 0 };
  }

  const willDraw = Math.min(linesFit, remaining);

  if (willDraw < remaining && remaining - willDraw < MIN_LINES_WIDOW) {
    if (linesDrawn === 0) {
      return { action: 'pageBreak', linesToDraw: 0 };
    }
    return { action: 'pageBreak', linesToDraw: 0 };
  }

  return { action: 'draw', linesToDraw: willDraw };
}

export function planHeadingBreak(
  currentY: number,
  headingHeight: number,
  followingLineH: number,
  textAreaBottom: number,
  minFollowingLines: number = MIN_LINES_AFTER_HEADING
): 'draw' | 'pageBreak' {
  const needed = headingHeight + minFollowingLines * followingLineH;
  if (currentY + needed > textAreaBottom) {
    return 'pageBreak';
  }
  return 'draw';
}
