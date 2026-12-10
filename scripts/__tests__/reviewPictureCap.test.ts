import { describe, expect, it } from 'vitest';
import { REVIEW_PICTURE_CAP, reviewPictureCount, reviewPictureProblem } from '../audit/reviewPictureCap';

const img = (n: number) => Array.from({ length: n }, (_, i) => `<img src="shot-${i}.png" alt="">`).join('\n');

describe('review page picture cap (CIV-4965)', () => {
  it('passes today plus the deciding picture', () => {
    expect(REVIEW_PICTURE_CAP).toBe(2);
    expect(reviewPictureProblem(`<main>${img(2)}</main>`)).toBeNull();
  });

  it('fails a third picture', () => {
    expect(reviewPictureProblem(`<main>${img(3)}</main>`)).toMatch(/3 pictures/);
  });

  it('counts videos and CSS images, and a <picture> with its <img> once', () => {
    expect(reviewPictureCount('<video src="a.mp4"></video><div style="background:url(b.png)"></div><picture><source srcset="c.webp"><img src="c.png"></picture>')).toBe(3);
  });

  it('ignores pictures inside HTML comments (the template checklist)', () => {
    expect(reviewPictureCount(`<!-- ${img(5)} -->${img(1)}`)).toBe(1);
  });

  it('lets more through only with Ryan\'s quoted ask on the page', () => {
    expect(reviewPictureProblem(`${img(4)}<p>Ryan asked for more: "show me every stop"</p>`)).toBeNull();
    expect(reviewPictureProblem(`${img(4)}<p>Ryan asked for more:</p>`)).toMatch(/4 pictures/);
  });
});
