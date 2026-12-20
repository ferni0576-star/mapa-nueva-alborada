// KML en vivo de los puentes, caminos y estructuras de Nueva Alborada, para Google Earth (enlace de red que se actualiza).
// Solo devuelve datos que ya son de lectura pública (tabla na_items).
import "./kml.js";
const SEED = "https://ferni0576-star.github.io/mapa-nueva-alborada/items.json";
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
Deno.serve(async () => {
  try {
    const [seed, rows] = await Promise.all([
      fetch(SEED).then((r) => (r.ok ? r.json() : [])),
      fetch(`${URL_}/rest/v1/na_items?select=id,data,borrado`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }).then((r) => (r.ok ? r.json() : [])),
    ]);
    const m = new Map<string, any>((seed as any[]).map((x) => [x.id, x]));
    for (const r of rows as any[]) r.borrado ? m.delete(r.id) : m.set(r.id, { id: r.id, ...r.data });
    const kml = (globalThis as any).buildKML([...m.values()], `${URL_}/storage/v1/object/public/na-fotos/`, "Puentes y caminos de Nueva Alborada (en vivo)");
    return new Response(kml, { headers: { "Content-Type": "application/vnd.google-earth.kml+xml; charset=utf-8", "Content-Disposition": 'inline; filename="nueva-alborada.kml"', "Cache-Control": "max-age=60", "Access-Control-Allow-Origin": "*" } });
  } catch (e) {
    return new Response("Error: " + (e as Error).message, { status: 500 });
  }
});
