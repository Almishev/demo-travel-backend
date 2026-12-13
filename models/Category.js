import mongoose, {model, models, Schema} from "mongoose";

const CategorySchema = new Schema({
  name: {type:String,required:true},
  slug: {type:String, unique: true, sparse: true},
  parent: {type:mongoose.Types.ObjectId, ref:'Category'},
  kind: String,
  travelType: String,
  properties: [{type:Object}],
  image: {type:String}
});

export const Category = models?.Category || model('Category', CategorySchema);