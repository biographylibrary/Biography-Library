import type { AnyClient } from '@/lib/server/service-client';

const SUBMIT_THROTTLE_WINDOW_SECS = 60;
const SUBMIT_THROTTLE_MAX = 3;

/** Azioni distinte per `check_and_record_submit_attempt` (non si consumano a vicenda). */
export type SubmitThrottleAction =
  | 'review_submit'
  | 'approve_final_pdf'
  | 'approve_text'
  | 'preprint_check'
  | 'moderation_resubmit'
  | 'record_pdf_draft';

export async function checkPerUserThrottle(
  supabase: AnyClient,
  userId: string,
  action: SubmitThrottleAction
): Promise<boolean> {
  const { data, error } = await supabase.rpc('check_and_record_submit_attempt', {
    p_user_id: userId,
    p_window_secs: SUBMIT_THROTTLE_WINDOW_SECS,
    p_max_attempts: SUBMIT_THROTTLE_MAX,
    p_action: action,
  });
  if (error) {
    console.error('[submit-throttle] RPC error:', error);
    return true;
  }
  return data === true;
}
