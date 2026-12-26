import type { SupabaseClient } from '@supabase/supabase-js';
import { biographyFilePath, EXPORTS_BUCKET } from '@/lib/biography-files';
import { loadPermanenceExportBundle, type PermanenceExportBundle } from '@/lib/permanence-bundle';
import { buildPermanencePlainText } from '@/lib/permanence-text-export';
import { umIdBaseUrl } from '@/lib/um-id-url';

type AnyClient = SupabaseClient<any, any, any>;

const FONT_BODY = 'Noto Serif';
/** docx `size` is half-points */
const SZ_BODY = 22; // 11pt

/** Il testo semplice in Word, una riga per paragrafo: il .docx depositato segue lo stesso schema del .txt. */
async function buildUtf8DocxBuffer(plainText: string): Promise<Buffer> {
  const {
    AlignmentType,
    Document,
    LineRuleType,
    PageOrientation,
    Paragraph,
    Packer,
    TextRun,
  } = await import('docx');

  const lines = plainText.replace(/\r\n/g, '\n').split('\n');
  const children = lines.map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { line: 276, lineRule: LineRuleType.AUTO, after: 0 },
        children: [
          new TextRun({
            text: line.length === 0 ? ' ' : line,
            font: FONT_BODY,
            size: SZ_BODY,
          }),
        ],
      })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906,
              height: 16838,
              orientation: PageOrientation.PORTRAIT,
            },
          },
        },
        children,
      },
    ],
  });
  return Packer.toBuffer(doc);
}

function buildPermanenceStoredText(bundle: PermanenceExportBundle): string {
  return buildPermanencePlainText(
    bundle.bio,
    bundle.events,
    bundle.relations,
    umIdBaseUrl(),
    bundle.bookParts
  );
}

/**
 * Writes biography.txt / biography.docx with the invariant permanence header
 * and updates export_txt_url / export_docx_url. Does not mint UM ids.
 */
export async function generateAndStorePermanenceTextExports(
  svc: AnyClient,
  biographyId: string
): Promise<{ txtUrl: string | null; docxUrl: string | null }> {
  const bundle = await loadPermanenceExportBundle(svc, biographyId);
  if (!bundle) {
    throw new Error(`Biography not found: ${biographyId}`);
  }

  const txtContent = buildPermanenceStoredText(bundle);
  const txtBytes = Buffer.from(txtContent, 'utf-8');
  const docxBuffer = await buildUtf8DocxBuffer(txtContent);

  const txtPath = biographyFilePath(biographyId, 'txt');
  const docxPath = biographyFilePath(biographyId, 'docx');

  const [txtUpload, docxUpload] = await Promise.all([
    svc.storage.from(EXPORTS_BUCKET).upload(txtPath, txtBytes, {
      contentType: 'text/plain; charset=utf-8',
      upsert: true,
    }),
    svc.storage.from(EXPORTS_BUCKET).upload(docxPath, docxBuffer, {
      contentType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      upsert: true,
    }),
  ]);

  if (txtUpload.error) {
    throw new Error(`txt upload failed: ${txtUpload.error.message}`);
  }
  if (docxUpload.error) {
    throw new Error(`docx upload failed: ${docxUpload.error.message}`);
  }

  const { data: txtUrlData } = svc.storage.from(EXPORTS_BUCKET).getPublicUrl(txtPath);
  const { data: docxUrlData } = svc.storage.from(EXPORTS_BUCKET).getPublicUrl(docxPath);

  const txtUrl = txtUrlData?.publicUrl ?? null;
  const docxUrl = docxUrlData?.publicUrl ?? null;

  const { error: updateError } = await svc
    .from('biographies')
    .update({
      export_txt_url: txtUrl,
      export_docx_url: docxUrl,
    })
    .eq('id', biographyId)
    // Se nel frattempo la scheda non è più pubblicata, questi file non si offrono.
    .eq('status', 'published');

  if (updateError) {
    throw new Error(`export url update failed: ${updateError.message}`);
  }

  return { txtUrl, docxUrl };
}
