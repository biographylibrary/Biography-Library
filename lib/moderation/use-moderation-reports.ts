import { useState, useEffect, useCallback } from 'react';
import { fetchPeople } from '@/lib/admin/people-client';
import { supabase } from '@/lib/supabase';
import { ModerationReport, ModerationFilters } from './types';

interface UseModerationReportsResult {
  reports: ModerationReport[];
  unassignedCount: number;
  appealsCount: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useModerationReports(filters: ModerationFilters): UseModerationReportsResult {
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [unassignedCount, setUnassignedCount] = useState(0);
  const [appealsCount, setAppealsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        let query = supabase
          .from('moderation_reports')
          .select(`
            id,
            biography_id,
            reporter_id,
            reporter_email,
            reporter_name,
            origin,
            appeal_status,
            appeal_submitted_at,
            appeal_decided_at,
            appeal_reason,
            biography_status_before_decision,
            report_type,
            description,
            status,
            assigned_to,
            assigned_moderator_id,
            assigned_at,
            ai_analysis,
            ai_violation_level,
            decision,
            decision_reason,
            moderator_notes,
            decided_by,
            decided_at,
            reviewed_by,
            reviewed_at,
            created_at,
            updated_at,
            biographies!biography_id (
              title,
              status,
              user_id
            )
          `);

        if (filters.status === 'appeal_pending') {
          query = query.eq('appeal_status', 'pending');
        } else if (filters.status !== 'all') {
          query = query.eq('status', filters.status);
        }

        if (filters.type !== 'all') {
          query = query.eq('report_type', filters.type);
        }

        query = query.order('created_at', { ascending: filters.sort === 'oldest' });

        const { data, error: fetchError } = await query;

        if (cancelled) return;

        if (fetchError) {
          setError(fetchError.message);
          return;
        }

        const people = await fetchPeople(
          (data ?? []).flatMap((r: any) => [r.biographies?.user_id, r.reviewed_by, r.reporter_id])
        );
        if (cancelled) return;

        const mapped: ModerationReport[] = (data ?? []).map((row: any) => ({
          id: row.id,
          biography_id: row.biography_id,
          reporter_id: row.reporter_id,
          reporter_email: row.reporter_email
            ?? (row.reporter_id
              ? (people[row.reporter_id]?.email ?? people[row.reporter_id]?.name ?? null)
              : null),
          reporter_name: row.reporter_name
            ?? (row.reporter_id ? (people[row.reporter_id]?.name ?? null) : null),
          origin: row.origin ?? null,
          appeal_status: row.appeal_status ?? null,
          appeal_submitted_at: row.appeal_submitted_at ?? null,
          appeal_decided_at: row.appeal_decided_at ?? null,
          appeal_reason: row.appeal_reason ?? null,
          biography_status_before_decision: row.biography_status_before_decision ?? null,
          report_type: row.report_type,
          description: row.description,
          status: row.status,
          assigned_to: row.assigned_to,
          assigned_moderator_id: row.assigned_moderator_id,
          assigned_at: row.assigned_at,
          ai_analysis: row.ai_analysis ?? {},
          ai_violation_level: row.ai_violation_level,
          decision: row.decision,
          decision_reason: row.decision_reason,
          moderator_notes: row.moderator_notes,
          decided_by: row.decided_by,
          decided_at: row.decided_at,
          reviewed_by: row.reviewed_by ?? null,
          reviewed_at: row.reviewed_at ?? null,
          reviewed_by_name: row.reviewed_by ? (people[row.reviewed_by]?.name ?? null) : null,
          created_at: row.created_at,
          updated_at: row.updated_at,
          biography_title: row.biographies?.title ?? null,
          biography_author: row.biographies?.user_id ? (people[row.biographies.user_id]?.name ?? null) : null,
          biography_author_id: row.biographies?.user_id ?? null,
          biography_status: row.biographies?.status ?? null,
        }));

        setReports(mapped);
      } catch (err: any) {
        if (!cancelled) setError(err.message ?? 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    async function loadCounts() {
      const count = async (column: string, value: string) =>
        (await supabase.from('moderation_reports').select('id', { count: 'exact', head: true }).eq(column, value)).count ?? 0;
      const [unassigned, appeals] = await Promise.all([
        count('status', 'unassigned'),
        count('appeal_status', 'pending'),
      ]);
      if (cancelled) return;
      setUnassignedCount(unassigned);
      setAppealsCount(appeals);
    }

    load();
    loadCounts();

    return () => { cancelled = true; };
  }, [filters.status, filters.type, filters.sort, tick]);

  return { reports, unassignedCount, appealsCount, loading, error, refresh };
}
