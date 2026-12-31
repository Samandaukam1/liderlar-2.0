import { HomeLink } from "@/components/encyclopedia/site-menu";

export default function TenantNotFound() {
  return (
    <div className="e-page"><div className="e-card e-empty">
      <h1>Sahifa topilmadi</h1>
      <p>Havola eskirgan yoki sahifa e’londan olingan. Yuqoridagi menyudan kerakli bo‘limni tanlang.</p>
      <HomeLink />
    </div></div>
  );
}
