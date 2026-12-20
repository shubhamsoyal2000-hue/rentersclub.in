export const coverExperimentLength = 28 * 24 * 60 * 60 * 1000;
export const minCoverImpressions = 250;

export function coverArm(session: string) {
  return (parseInt(session.charAt(0), 16) % 2) as 0 | 1;
}

type Count = { views: number; clicks: number };
export function winningCover(a: Count, b: Count): 0 | 1 {
  if (a.views < minCoverImpressions || b.views < minCoverImpressions ||
      a.clicks < 0 || b.clicks < 0 || a.clicks > a.views || b.clicks > b.views ||
      a.clicks+b.clicks < 20) return 0;
  const p = (a.clicks+b.clicks)/(a.views+b.views);
  const error = Math.sqrt(p*(1-p)*(1/a.views+1/b.views));
  // One predeclared evaluation (after the 28-day test); don't select on early noise.
  return error > 0 && (b.clicks/b.views-a.clicks/a.views)/error > 1.96 ? 1 : 0;
}
