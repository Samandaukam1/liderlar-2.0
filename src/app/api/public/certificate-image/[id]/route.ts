import { publicCertificateImages } from "@/lib/data/certificate-images";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  EVIDENCE_BUCKET,
  EVIDENCE_MAX_BYTES,
  matchesEvidenceBytes,
} from "@/lib/profile-editor/evidence-rules";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const missing = () => new Response(null, { status: 404, headers });
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
    return missing();
  try {
    const [image] = await publicCertificateImages({ certificateId: id });
    if (!image) return missing();
    const { data } = await createAdminClient()
      .storage.from(EVIDENCE_BUCKET)
      .download(image.path);
    if (
      !data ||
      data.size > EVIDENCE_MAX_BYTES ||
      !matchesEvidenceBytes(
        new Uint8Array(await data.slice(0, 32).arrayBuffer()),
        image.mime,
      )
    )
      return missing();
    if (image.mime === "application/pdf") {
      const { certificatePreview } =
        await import("@/lib/data/certificate-preview");
      const preview = await certificatePreview(data);
      return new Response(new Uint8Array(preview), {
        headers: { ...headers, "Content-Type": "image/webp" },
      });
    }
    return new Response(data, {
      headers: { ...headers, "Content-Type": image.mime },
    });
  } catch {
    console.error("Certificate preview unavailable", id);
    return missing();
  }
}
