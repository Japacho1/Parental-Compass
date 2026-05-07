export interface PercentilePoint {
  ageMonths: number;
  p3: number;
  p15: number;
  p50: number;
  p85: number;
  p97: number;
}

export const WHO_WEIGHT_BOYS: PercentilePoint[] = [
  { ageMonths: 0,  p3: 2.5, p15: 2.9, p50: 3.3, p85: 3.9, p97: 4.3 },
  { ageMonths: 1,  p3: 3.4, p15: 3.9, p50: 4.5, p85: 5.1, p97: 5.7 },
  { ageMonths: 2,  p3: 4.4, p15: 5.1, p50: 5.6, p85: 6.3, p97: 7.1 },
  { ageMonths: 3,  p3: 5.1, p15: 5.7, p50: 6.4, p85: 7.2, p97: 8.0 },
  { ageMonths: 4,  p3: 5.6, p15: 6.3, p50: 7.0, p85: 7.9, p97: 8.7 },
  { ageMonths: 5,  p3: 6.1, p15: 6.9, p50: 7.5, p85: 8.4, p97: 9.3 },
  { ageMonths: 6,  p3: 6.4, p15: 7.1, p50: 7.9, p85: 8.8, p97: 9.7 },
  { ageMonths: 7,  p3: 6.7, p15: 7.4, p50: 8.3, p85: 9.2, p97: 10.2 },
  { ageMonths: 8,  p3: 6.9, p15: 7.7, p50: 8.6, p85: 9.6, p97: 10.5 },
  { ageMonths: 9,  p3: 7.1, p15: 7.9, p50: 8.9, p85: 9.9, p97: 10.9 },
  { ageMonths: 10, p3: 7.4, p15: 8.2, p50: 9.2, p85: 10.2, p97: 11.2 },
  { ageMonths: 11, p3: 7.6, p15: 8.4, p50: 9.4, p85: 10.5, p97: 11.5 },
  { ageMonths: 12, p3: 7.7, p15: 8.6, p50: 9.6, p85: 10.8, p97: 11.8 },
  { ageMonths: 15, p3: 8.2, p15: 9.1, p50: 10.3, p85: 11.5, p97: 12.6 },
  { ageMonths: 18, p3: 8.7, p15: 9.6, p50: 10.9, p85: 12.2, p97: 13.4 },
  { ageMonths: 21, p3: 9.1, p15: 10.2, p50: 11.5, p85: 12.9, p97: 14.2 },
  { ageMonths: 24, p3: 9.7, p15: 10.8, p50: 12.2, p85: 13.6, p97: 15.0 },
];

export const WHO_WEIGHT_GIRLS: PercentilePoint[] = [
  { ageMonths: 0,  p3: 2.4, p15: 2.8, p50: 3.2, p85: 3.7, p97: 4.2 },
  { ageMonths: 1,  p3: 3.2, p15: 3.6, p50: 4.2, p85: 4.8, p97: 5.5 },
  { ageMonths: 2,  p3: 4.0, p15: 4.5, p50: 5.1, p85: 5.8, p97: 6.6 },
  { ageMonths: 3,  p3: 4.6, p15: 5.2, p50: 5.8, p85: 6.7, p97: 7.5 },
  { ageMonths: 4,  p3: 5.1, p15: 5.7, p50: 6.4, p85: 7.3, p97: 8.2 },
  { ageMonths: 5,  p3: 5.5, p15: 6.1, p50: 6.9, p85: 7.8, p97: 8.8 },
  { ageMonths: 6,  p3: 5.8, p15: 6.5, p50: 7.3, p85: 8.2, p97: 9.3 },
  { ageMonths: 7,  p3: 6.0, p15: 6.8, p50: 7.6, p85: 8.6, p97: 9.7 },
  { ageMonths: 8,  p3: 6.3, p15: 7.0, p50: 7.9, p85: 9.0, p97: 10.2 },
  { ageMonths: 9,  p3: 6.5, p15: 7.3, p50: 8.2, p85: 9.3, p97: 10.5 },
  { ageMonths: 10, p3: 6.7, p15: 7.5, p50: 8.5, p85: 9.6, p97: 10.9 },
  { ageMonths: 11, p3: 6.9, p15: 7.7, p50: 8.7, p85: 9.9, p97: 11.2 },
  { ageMonths: 12, p3: 7.1, p15: 7.9, p50: 9.0, p85: 10.2, p97: 11.5 },
  { ageMonths: 15, p3: 7.6, p15: 8.5, p50: 9.6, p85: 10.9, p97: 12.4 },
  { ageMonths: 18, p3: 8.1, p15: 9.1, p50: 10.2, p85: 11.6, p97: 13.2 },
  { ageMonths: 21, p3: 8.6, p15: 9.7, p50: 10.9, p85: 12.4, p97: 14.0 },
  { ageMonths: 24, p3: 9.0, p15: 10.2, p50: 11.5, p85: 13.1, p97: 14.9 },
];

export const WHO_HEIGHT_BOYS: PercentilePoint[] = [
  { ageMonths: 0,  p3: 46.1, p15: 48.2, p50: 49.9, p85: 51.8, p97: 53.4 },
  { ageMonths: 1,  p3: 50.8, p15: 52.8, p50: 54.7, p85: 56.7, p97: 58.4 },
  { ageMonths: 2,  p3: 54.4, p15: 56.4, p50: 58.4, p85: 60.4, p97: 62.2 },
  { ageMonths: 3,  p3: 57.4, p15: 59.5, p50: 61.4, p85: 63.6, p97: 65.5 },
  { ageMonths: 4,  p3: 59.9, p15: 62.2, p50: 63.9, p85: 66.2, p97: 68.0 },
  { ageMonths: 5,  p3: 62.1, p15: 64.4, p50: 65.9, p85: 68.3, p97: 70.1 },
  { ageMonths: 6,  p3: 64.0, p15: 66.3, p50: 67.6, p85: 70.1, p97: 71.9 },
  { ageMonths: 7,  p3: 65.6, p15: 68.0, p50: 69.2, p85: 71.8, p97: 73.5 },
  { ageMonths: 8,  p3: 67.0, p15: 69.5, p50: 70.6, p85: 73.2, p97: 75.0 },
  { ageMonths: 9,  p3: 68.3, p15: 70.9, p50: 72.0, p85: 74.7, p97: 76.5 },
  { ageMonths: 10, p3: 69.5, p15: 72.2, p50: 73.3, p85: 76.0, p97: 77.9 },
  { ageMonths: 11, p3: 70.7, p15: 73.5, p50: 74.5, p85: 77.3, p97: 79.1 },
  { ageMonths: 12, p3: 71.8, p15: 74.6, p50: 75.7, p85: 78.5, p97: 80.3 },
  { ageMonths: 15, p3: 74.8, p15: 77.7, p50: 79.1, p85: 82.0, p97: 84.0 },
  { ageMonths: 18, p3: 77.5, p15: 80.5, p50: 82.3, p85: 85.3, p97: 87.4 },
  { ageMonths: 21, p3: 80.0, p15: 83.2, p50: 85.1, p85: 88.3, p97: 90.4 },
  { ageMonths: 24, p3: 82.3, p15: 85.6, p50: 87.8, p85: 91.0, p97: 93.3 },
];

export const WHO_HEIGHT_GIRLS: PercentilePoint[] = [
  { ageMonths: 0,  p3: 45.6, p15: 47.3, p50: 49.1, p85: 50.9, p97: 52.5 },
  { ageMonths: 1,  p3: 49.8, p15: 51.7, p50: 53.7, p85: 55.6, p97: 57.4 },
  { ageMonths: 2,  p3: 53.0, p15: 55.1, p50: 57.1, p85: 59.2, p97: 61.2 },
  { ageMonths: 3,  p3: 55.6, p15: 57.7, p50: 59.8, p85: 62.0, p97: 64.0 },
  { ageMonths: 4,  p3: 57.8, p15: 60.0, p50: 62.1, p85: 64.4, p97: 66.4 },
  { ageMonths: 5,  p3: 59.6, p15: 61.9, p50: 64.0, p85: 66.3, p97: 68.5 },
  { ageMonths: 6,  p3: 61.2, p15: 63.5, p50: 65.7, p85: 68.1, p97: 70.3 },
  { ageMonths: 7,  p3: 62.7, p15: 65.0, p50: 67.3, p85: 69.8, p97: 72.0 },
  { ageMonths: 8,  p3: 64.0, p15: 66.4, p50: 68.7, p85: 71.3, p97: 73.5 },
  { ageMonths: 9,  p3: 65.3, p15: 67.7, p50: 70.1, p85: 72.7, p97: 75.0 },
  { ageMonths: 10, p3: 66.5, p15: 69.0, p50: 71.5, p85: 74.2, p97: 76.5 },
  { ageMonths: 11, p3: 67.7, p15: 70.2, p50: 72.8, p85: 75.5, p97: 77.9 },
  { ageMonths: 12, p3: 68.9, p15: 71.4, p50: 74.0, p85: 76.9, p97: 79.2 },
  { ageMonths: 15, p3: 72.0, p15: 74.7, p50: 77.5, p85: 80.4, p97: 82.9 },
  { ageMonths: 18, p3: 74.9, p15: 77.7, p50: 80.7, p85: 83.8, p97: 86.5 },
  { ageMonths: 21, p3: 77.5, p15: 80.5, p50: 83.7, p85: 87.0, p97: 89.9 },
  { ageMonths: 24, p3: 80.0, p15: 83.2, p50: 86.4, p85: 89.8, p97: 92.9 },
];

export function getWHOData(type: "weight" | "height", gender: "male" | "female" | "unknown"): PercentilePoint[] {
  const isBoy = gender !== "female";
  if (type === "weight") return isBoy ? WHO_WEIGHT_BOYS : WHO_WEIGHT_GIRLS;
  return isBoy ? WHO_HEIGHT_BOYS : WHO_HEIGHT_GIRLS;
}

export function interpolatePercentile(data: PercentilePoint[], ageMonths: number, percentile: "p3" | "p15" | "p50" | "p85" | "p97"): number {
  if (ageMonths <= data[0]!.ageMonths) return data[0]![percentile];
  if (ageMonths >= data[data.length - 1]!.ageMonths) return data[data.length - 1]![percentile];
  for (let i = 0; i < data.length - 1; i++) {
    const lo = data[i]!;
    const hi = data[i + 1]!;
    if (ageMonths >= lo.ageMonths && ageMonths <= hi.ageMonths) {
      const t = (ageMonths - lo.ageMonths) / (hi.ageMonths - lo.ageMonths);
      return lo[percentile] + t * (hi[percentile] - lo[percentile]);
    }
  }
  return data[data.length - 1]![percentile];
}

export function estimatePercentileRank(data: PercentilePoint[], ageMonths: number, value: number): string {
  const p3 = interpolatePercentile(data, ageMonths, "p3");
  const p15 = interpolatePercentile(data, ageMonths, "p15");
  const p50 = interpolatePercentile(data, ageMonths, "p50");
  const p85 = interpolatePercentile(data, ageMonths, "p85");
  const p97 = interpolatePercentile(data, ageMonths, "p97");
  if (value < p3) return "Below 3rd";
  if (value < p15) return "3rd–15th";
  if (value < p50) return "15th–50th";
  if (value < p85) return "50th–85th";
  if (value < p97) return "85th–97th";
  return "Above 97th";
}
