import {model, models, Schema} from "mongoose";

const PartnerSchema = new Schema({
  name: {type: String, required: true},
  siteUrl: {type: String, required: true},
  enabled: {type: Boolean, default: true},
  slug: {type: String, unique: true, sparse: true},
}, {
  timestamps: true,
});

export const Partner = models?.Partner || model("Partner", PartnerSchema);

export async function ensureDefaultPartner() {
  const count = await Partner.countDocuments();
  if (count > 0) return;
  await Partner.create({
    name: "Holiday Formula",
    siteUrl: "https://www.holidayformula.com",
    enabled: true,
    slug: "holiday-formula",
  });
}
