/**
 * A QR code's modules as one SVG path, in a grid where each module is 1 by 1. Pure, so it is tested in Node. Runs of
 * dark modules along a row become one rectangle each, so a code of 100 by 100 modules is a few thousand short
 * commands, not ten thousand squares.
 */

/** The path of the dark modules of a matrix (`true` is dark), offset by `margin` modules on every side. */
export const qrPath = (matrix: readonly (readonly boolean[])[], margin = 0): string => {
  const parts: string[] = [];
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      let end = x;
      while (end < row.length && row[end]) end += 1;
      parts.push(`M${String(x + margin)} ${String(y + margin)}h${String(end - x)}v1h${String(x - end)}z`);
      x = end;
    }
  });
  return parts.join("");
};
