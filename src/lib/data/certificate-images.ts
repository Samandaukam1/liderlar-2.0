import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { validEvidencePath, evidenceExtension } from "@/lib/profile-editor/evidence-rules";

export async function publicCertificateImages(filter: { candidateId: string } | { certificateId: string }) {
  const query = createAdminClient()
    .from("candidate_certificates")
    .select(
      "id,candidate_id,title,candidates!inner(status),certificate_evidence!inner(candidate_id,path,mime_type)",
    )
    .eq("trust", "verified")
    .eq("candidates.status", "published")
    .is("candidates.deleted_at", null)
    .in("certificate_evidence.mime_type", ["image/jpeg", "image/png", "image/webp", "application/pdf"])
    .order("sort_order").order("id");
  const { data, error } = await ("candidateId" in filter
    ? query.eq("candidate_id", filter.candidateId)
    : query.eq("id", filter.certificateId));
  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const evidence = Array.isArray(row.certificate_evidence)
      ? row.certificate_evidence[0]
      : row.certificate_evidence;
    if (
      !evidence ||
      evidence.candidate_id !== row.candidate_id ||
      !validEvidencePath(evidence.path, row.candidate_id, row.id) ||
      !evidence.path.endsWith(`.${evidenceExtension(evidence.mime_type)}`)
    )
      return [];
    return [
      {
        path: evidence.path,
        mime: evidence.mime_type,
        item: {
          id: row.id,
          url: `/api/public/certificate-image/${row.id}`,
          alt: row.title,
        },
      },
    ];
  });
}
