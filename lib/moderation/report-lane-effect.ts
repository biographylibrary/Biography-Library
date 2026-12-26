import { reportLane, type ReportType } from '@/lib/moderation/types';

export type LaneEffect =
  | { kind: 'none' }
  | { kind: 'suspend' }
  | { kind: 'remove' };

/** What a new report does to a biography that is already public. */
export function laneEffect(type: ReportType, status: string): LaneEffect {
  if (status !== 'published') return { kind: 'none' };
  const lane = reportLane(type);
  if (lane === 'immediate') return { kind: 'suspend' };
  if (lane === 'level1') return { kind: 'remove' };
  return { kind: 'none' };
}

/** Riga di apertura nel registro del caso. La legge solo lo staff. */
export const LANE_REGISTER_MESSAGE: Record<LaneEffect['kind'], string> = {
  suspend:
    'Immediate-lane report. The biography is no longer public. The author has 14 days to send a death certificate or equivalent document.',
  remove: 'Level 1 report on an already public biography. The biography was removed, without a verification suspension.',
  none: 'Ordinary-lane report. The state of the biography does not change until a reviewer decides.',
};
