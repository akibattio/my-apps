// 車の写真（バケット vehicle-images）を、期限つきの URL で見せるための道具。
// バケットは非公開にする。images.image_url には、置き場所の中の場所（path）を入れる。
// 前の版は公開の URL を丸ごと入れていたので、その形からも path を取り出す。
// path が取り出せない物（よその URL など）は出さない。
import { createAdminClient } from "@/lib/supabase/admin";

export const VEHICLE_IMAGES_BUCKET = "vehicle-images";
// 期限つき URL の長さ（秒）。画面を開いてから見ている間に切れない長さ。
const SIGNED_URL_SECONDS = 60 * 60;

const PUBLIC_MARK = `/storage/v1/object/public/${VEHICLE_IMAGES_BUCKET}/`;

// image_url の中身から、置き場所の中の path を取り出す。取り出せなければ null。
export function vehicleImagePath(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  let path: string;
  if (/^https?:\/\//i.test(imageUrl)) {
    // 前の版の公開の URL。当社の Supabase の住所で、このバケットの物だけを受け付ける。
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    let u: URL;
    try {
      u = new URL(imageUrl);
    } catch {
      return null;
    }
    if (!base) return null;
    try {
      if (u.origin !== new URL(base).origin) return null;
    } catch {
      return null;
    }
    const at = u.pathname.indexOf(PUBLIC_MARK);
    if (at !== 0) return null;
    try {
      path = decodeURIComponent(u.pathname.slice(PUBLIC_MARK.length));
    } catch {
      return null;
    }
  } else {
    path = imageUrl;
  }
  // アプリが作る場所は vehicles/ で始まる。上の階へ出る形は受け付けない。
  if (!path.startsWith("vehicles/") || path.includes("..") || path.includes("//")) return null;
  return path;
}

// image_url の並びを、同じ順の期限つき URL に替える。作れなかった物は null。
// 呼ぶ側で、見てよい行だけに絞ってから渡すこと（ここでは持ち主を確かめない）。
export async function signVehicleImageUrls(imageUrls: (string | null | undefined)[]): Promise<(string | null)[]> {
  const paths = imageUrls.map(vehicleImagePath);
  const wanted = Array.from(new Set(paths.filter((p): p is string => !!p)));
  if (wanted.length === 0) return paths.map(() => null);
  const admin = createAdminClient();
  const { data, error } = await admin.storage.from(VEHICLE_IMAGES_BUCKET).createSignedUrls(wanted, SIGNED_URL_SECONDS);
  if (error || !data) {
    console.error("[vehicle-images] signed url failed:", error?.message ?? "no data");
    return paths.map(() => null);
  }
  const byPath = new Map<string, string>();
  for (const d of data) if (d.path && d.signedUrl && !d.error) byPath.set(d.path, d.signedUrl);
  return paths.map((p) => (p ? byPath.get(p) ?? null : null));
}

// 行の配列の image_url を、期限つき URL に置き換えた新しい配列を返す。作れなかった行は落とす。
export async function withSignedImageUrls<T extends { image_url: string }>(rows: T[]): Promise<T[]> {
  const signed = await signVehicleImageUrls(rows.map((r) => r.image_url));
  const out: T[] = [];
  rows.forEach((r, i) => {
    const s = signed[i];
    if (s) out.push({ ...r, image_url: s });
  });
  return out;
}
