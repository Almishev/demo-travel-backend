import {mongooseConnect} from "@/lib/mongoose";
import {isAdminRequest} from "@/pages/api/auth/[...nextauth]";
import {Partner, ensureDefaultPartner} from "@/models/Partner";
import {generateUniqueSlug} from "@/lib/slugify";
import {assertWordPressPackages, normalizeSiteUrl} from "@/lib/partnerUrl";

export default async function handle(req, res) {
  await mongooseConnect();
  await isAdminRequest(req, res);

  if (req.method === "GET") {
    await ensureDefaultPartner();
    const partners = await Partner.find().sort({ createdAt: 1 });
    return res.json(partners);
  }

  if (req.method === "POST") {
    try {
      const name = String(req.body.name || "").trim();
      const siteUrl = normalizeSiteUrl(req.body.siteUrl);
      const enabled = req.body.enabled !== false;
      if (!name) return res.status(400).json({ message: "Липсва име" });
      await assertWordPressPackages(siteUrl);
      const slug = await generateUniqueSlug(name, async (slugToCheck) => {
        const existing = await Partner.findOne({ slug: slugToCheck });
        return !!existing;
      });
      const partner = await Partner.create({ name, siteUrl, enabled, slug });
      return res.json(partner);
    } catch (error) {
      return res.status(400).json({ message: error.message || "Неуспешен запис" });
    }
  }

  if (req.method === "PUT") {
    try {
      const { _id } = req.body;
      const name = String(req.body.name || "").trim();
      const siteUrl = normalizeSiteUrl(req.body.siteUrl);
      const enabled = req.body.enabled !== false;
      if (!_id) return res.status(400).json({ message: "Липсва партньор" });
      if (!name) return res.status(400).json({ message: "Липсва име" });
      await assertWordPressPackages(siteUrl);
      const current = await Partner.findById(_id);
      if (!current) return res.status(404).json({ message: "Партньорът не е намерен" });
      let slug = current.slug;
      if (!slug || name !== current.name) {
        slug = await generateUniqueSlug(name, async (slugToCheck) => {
          const existing = await Partner.findOne({ slug: slugToCheck, _id: { $ne: _id } });
          return !!existing;
        });
      }
      await Partner.updateOne({ _id }, { name, siteUrl, enabled, slug });
      return res.json(true);
    } catch (error) {
      return res.status(400).json({ message: error.message || "Неуспешен запис" });
    }
  }

  if (req.method === "DELETE") {
    const { _id } = req.query;
    if (!_id) return res.status(400).json({ message: "Липсва партньор" });
    await Partner.deleteOne({ _id });
    return res.json(true);
  }

  return res.status(405).json({ message: "Method not allowed" });
}
