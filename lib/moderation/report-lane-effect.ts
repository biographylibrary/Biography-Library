import { reportLane, type ReportType } from '@/lib/moderation/types';

/**
 * `suspend`: fuori dal catalogo, e l'autore ha 14 giorni per inviare un documento.
 * `hide`: fuori dal catalogo finché una persona decide. All'autore non si chiede niente.
 * Nessuna segnalazione rimuove da sola: rimuovere è sempre la decisione di una persona.
 */
export type LaneEffect = { kind: 'none' | 'suspend' | 'hide' };

/** What a new report does to a biography that is already public. */
export function laneEffect(type: ReportType, status: string): LaneEffect {
  if (status !== 'published') return { kind: 'none' };
  const lane = reportLane(type);
  if (lane === 'immediate') return { kind: 'suspend' };
  if (lane === 'level1') return { kind: 'hide' };
  return { kind: 'none' };
}

/** Riga di apertura nel registro del caso. La legge solo lo staff. */
export const LANE_REGISTER_MESSAGE: Record<LaneEffect['kind'], string> = {
  suspend:
    'Immediate-lane report. The biography is no longer public. The author has 14 days to send a death certificate or equivalent document.',
  hide: 'Level 1 report on an already public biography. The biography is hidden until a reviewer decides whether to remove it or publish it again.',
  none: 'Ordinary-lane report. The state of the biography does not change until a reviewer decides.',
};
