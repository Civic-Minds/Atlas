import { AnalysisCriteria } from '../types/gtfs';
import { computeMedian } from './transit-utils';
import { ALTERNATION_MIN_GAPS, typicalOfGaps } from './headway-utils';

/** A gap this many times the average counts as an outlier in the regularity score (its own rule, CIV-3743; transit-corridors reads it too). */
export const OUTLIER_GAP_RATIO = 1.5;

/**
 * Compute headway statistics and reliability score from a departure time array.
 */
export function computeHeadwayStats(times: number[]) {
    const gaps: number[] = [];
    for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);

    const avg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
    const plainMedian = computeMedian(gaps);
    // Alternating short and long gaps read their typical wait, not the short gap (#772).
    // The whole day's gaps, so a break between runs reads the median (#834).
    const median = gaps.length >= ALTERNATION_MIN_GAPS ? typicalOfGaps(gaps, true) : plainMedian;

    // Peak detection: 2-hour sliding window, O(n) two-pointer
    let peakHeadway = avg;
    let peakWindow = { start: times[0] ?? 0, end: (times[0] ?? 0) + 120 };
    let maxDensity = 0;
    let right = 0;

    for (let left = 0; left < times.length; left++) {
        const windowEnd = times[left] + 120;
        while (right < times.length && times[right] <= windowEnd) right++;
        const count = right - left;
        if (count > maxDensity) {
            maxDensity = count;
            peakWindow = { start: times[left], end: windowEnd };
            const peakGaps = [];
            for (let j = left + 1; j < right; j++) peakGaps.push(times[j] - times[j - 1]);
            peakHeadway = peakGaps.length ? peakGaps.reduce((a, b) => a + b, 0) / peakGaps.length : avg;
        }
    }

    const variance = gaps.length > 1
        ? gaps.reduce((acc, h) => acc + Math.pow(h - avg, 2), 0) / (gaps.length - 1)
        : 0;
    const stdDev = Math.sqrt(variance);
    const bunchedGaps = gaps.filter(g => g < avg * 0.25).length;
    const bunching = bunchedGaps / (gaps.length || 1);
    const bunchingPenalty = bunching * 60;
    const significantGaps = gaps.filter(g => g > avg * OUTLIER_GAP_RATIO).length;
    const outlierPenalty = gaps.length ? (significantGaps / gaps.length) * 40 : 0;
    const consistencyScore = avg > 0 ? Math.max(0, 100 - (stdDev / avg) * 50) : 0;
    const reliability = Math.max(0, consistencyScore - outlierPenalty - bunchingPenalty);
    const base = Math.max(...gaps, avg);

    return {
        avg,
        median,
        plainMedian,
        peakHeadway: Math.round(peakHeadway * 10) / 10,
        baseHeadway: Math.round(base * 10) / 10,
        peakWindow,
        variance: Math.round(variance * 10) / 10,
        bunchingFactor: Math.round(bunching * 100) / 100,
        reliabilityScore: Math.round(reliability),
        consistencyScore: Math.round(consistencyScore),
        bunchingPenalty: Math.round(bunchingPenalty),
        outlierPenalty: Math.round(outlierPenalty),
        gaps,
    };
}

/**
 * Estimating resources required for a route snapshot.
 */
export function computeResourceStats(
    avgHeadway: number,
    serviceSpan: { start: number; end: number },
    tripCount: number,
    criteria: AnalysisCriteria
) {
    if (avgHeadway <= 0) return { pvr: 0, opCostAnnual: 0, totalServiceHours: 0 };

    // PVR = ceil(Round Trip Time / Headway)
    // We don't have RTT directly in the analyzed result, but we can estimate it.
    // In a future phase, we should use actual trip durations.
    // For now, let's assume a heuristic: RTT is roughly 2x the average trip duration.
    // And average trip duration is roughly Span / TripCount.
    const spanMins = serviceSpan.end - serviceSpan.start;
    const estimatedTripDuration = spanMins / Math.max(1, tripCount);
    const estimatedRTT = estimatedTripDuration * 2;
    
    const pvr = Math.ceil(estimatedRTT / avgHeadway);
    
    // Annual Operating Cost
    // Total Hours per day = span * (60 / headway) / 60? No, simpler: tripCount * duration.
    const dailyServiceHours = (tripCount * estimatedTripDuration) / 60;
    const hourlyRate = criteria.hourlyRate || 150;
    const daysPerYear = 255; // Heuristic for weekdays
    
    const opCostAnnual = dailyServiceHours * hourlyRate * daysPerYear;

    return {
        pvr,
        opCostAnnual: Math.round(opCostAnnual),
        totalServiceHours: Math.round(dailyServiceHours * 10) / 10
    };
}
