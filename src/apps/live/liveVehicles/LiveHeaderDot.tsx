import { LiveStatusDot } from '../components/LiveStatusPill';
import type { worstLiveStatus } from '../../../../shared/liveStatus';

interface Props {
  isZoomedIn: boolean;
  headerStatus: ReturnType<typeof worstLiveStatus>;
  vehiclesInViewport: number;
  isLoading: boolean;
  hasAnyError: boolean;
  hasLiveElsewhere: boolean;
}

export function LiveHeaderDot({ isZoomedIn, headerStatus, vehiclesInViewport, isLoading, hasAnyError, hasLiveElsewhere }: Props) {
  return (
    <>
              {!isZoomedIn ? (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--text-dim)] shrink-0" />
              ) : headerStatus === 'live' && vehiclesInViewport > 0 ? (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--status-positive)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-positive)]" />
                </span>
              ) : headerStatus && headerStatus !== 'live' ? (
                // CIV-2902 (#1797): the shared Live / Delayed / Unavailable rule for the agency the header names (else the
                // worst in view), never green while that agency's vehicles can't be shown.
                <LiveStatusDot status={headerStatus} />
              ) : isLoading ? (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--status-caution)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-caution)]" />
                </span>
              ) : hasAnyError ? (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-negative)] shrink-0" />
              ) : hasLiveElsewhere ? (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-caution)] shrink-0" />
              ) : (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--text-dim)] shrink-0" />
              )}
    </>
  );
}
