'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { EMAIL_REPORT_TYPES, type ReportType } from '@/lib/moderation/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { reportTypeLabel } from './ReportTypeBadge';

interface EmailChannelReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

export function EmailChannelReportDialog({ open, onOpenChange, onCreated }: EmailChannelReportDialogProps) {
  const { t } = useTranslation();
  const [biographyId, setBiographyId] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [reportType, setReportType] = useState<ReportType>('living_person');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    try {
      const res = await fetchWithAgentAuth('/api/admin/moderation/email-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          biographyId: biographyId.trim(),
          reportType,
          reporterName: reporterName.trim(),
          reporterEmail: reporterEmail.trim(),
          description: description.trim(),
        }),
      });
      if (!res.ok) throw new Error('failed');
      toast.success(t.admin.emailReportSuccess);
      setBiographyId('');
      setReporterName('');
      setReporterEmail('');
      setDescription('');
      onOpenChange(false);
      onCreated();
    } catch {
      toast.error(t.admin.emailReportError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.admin.emailReportTitle}</DialogTitle>
          <DialogDescription>{t.admin.emailReportOpen}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="email-report-bio">{t.admin.emailReportBiographyId}</Label>
            <Input id="email-report-bio" value={biographyId} onChange={(e) => setBiographyId(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email-report-name">{t.admin.emailReportName}</Label>
            <Input id="email-report-name" value={reporterName} onChange={(e) => setReporterName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email-report-email">{t.admin.emailReportEmail}</Label>
            <Input id="email-report-email" type="email" value={reporterEmail} onChange={(e) => setReporterEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email-report-type">{t.admin.filterType}</Label>
            <Select value={reportType} onValueChange={(value) => setReportType(value as ReportType)}>
              <SelectTrigger id="email-report-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_REPORT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>{reportTypeLabel(type, t)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="email-report-body">{t.admin.emailReportDescription}</Label>
            <Textarea id="email-report-body" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
          </div>
          <div className="flex justify-end">
            <Button
              onClick={submit}
              disabled={submitting || !biographyId.trim() || !reporterName.trim() || !reporterEmail.trim()}
            >
              {t.admin.emailReportSubmit}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
