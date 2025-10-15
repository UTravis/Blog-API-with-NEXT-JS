import {Schema, models, model, Document, Types, Model} from "mongoose"

export interface ICategory extends Document {
  name: string;
  user: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>({
    name: {type: String, required: true, unique: true},
    user: {type: Schema.Types.ObjectId, ref: "User"}
},{timestamps: true})

// 👇 This ensures .find(), .create() etc. work properly in TypeScript
const Category: Model<ICategory> =
  models.Category || model<ICategory>("Category", categorySchema);

export default Category