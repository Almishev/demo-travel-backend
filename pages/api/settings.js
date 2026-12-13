import {mongooseConnect} from "@/lib/mongoose";
import {isAdminRequest} from "@/pages/api/auth/[...nextauth]";
import {Settings} from "@/models/Settings";
import {Product} from "@/models/Product";
import {deleteS3Object} from "@/lib/s3";

export default async function handle(req, res) {
  await mongooseConnect();
  await isAdminRequest(req,res);

  if (req.method === 'GET') {
    const settings = await Settings.find();
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.name] = setting.value;
    });
    res.json(settingsObj);
  }

  if (req.method === 'POST') {
    const ids = Array.isArray(req.body.homepageTripIds)
      ? [...new Set(req.body.homepageTripIds.filter(Boolean))].slice(0, 6)
      : [];

    await Product.updateMany({ isFeatured: true }, { isFeatured: false });
    if (ids.length > 0) {
      await Product.updateMany({ _id: { $in: ids } }, { isFeatured: true });
    }

    res.json({ success: true, count: ids.length });
  }

  if (req.method === 'DELETE') {
    const { videoType, mediaType } = req.body; // 'desktop', 'mobile', or 'image'
    
    // Get current settings
    const currentSettings = await Settings.find();
    const currentSettingsObj = {};
    currentSettings.forEach(setting => {
      currentSettingsObj[setting.name] = setting.value;
    });
    
    // Delete video from S3 and remove from settings
    if (videoType === 'desktop' && currentSettingsObj.heroVideoDesktop) {
      try {
        await deleteS3Object(currentSettingsObj.heroVideoDesktop);
        console.log('Deleted desktop video:', currentSettingsObj.heroVideoDesktop);
      } catch (error) {
        console.error('Error deleting desktop video:', error);
      }
      await Settings.findOneAndUpdate(
        {name: 'heroVideoDesktop'},
        {value: ''},
        {upsert: true}
      );
    }
    
    if (videoType === 'mobile' && currentSettingsObj.heroVideoMobile) {
      try {
        await deleteS3Object(currentSettingsObj.heroVideoMobile);
        console.log('Deleted mobile video:', currentSettingsObj.heroVideoMobile);
      } catch (error) {
        console.error('Error deleting mobile video:', error);
      }
      await Settings.findOneAndUpdate(
        {name: 'heroVideoMobile'},
        {value: ''},
        {upsert: true}
      );
    }
    
    // Delete image from S3 and remove from settings
    if (mediaType === 'image' && currentSettingsObj.heroImage) {
      try {
        await deleteS3Object(currentSettingsObj.heroImage);
        console.log('Deleted hero image:', currentSettingsObj.heroImage);
      } catch (error) {
        console.error('Error deleting hero image:', error);
      }
      await Settings.findOneAndUpdate(
        {name: 'heroImage'},
        {value: ''},
        {upsert: true}
      );
    }
    
    res.json({success: true});
  }
}
