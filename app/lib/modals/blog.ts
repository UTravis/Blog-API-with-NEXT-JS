import { Schema, model, models, Document, Types, Model } from "mongoose"

export interface IBlog extends Document {
  title: string;
  description?: string;
  user: Types.ObjectId;
  category: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const blogSchema = new Schema<IBlog>({
    title: {type: String, required: true},
    description: {type: String},
    user: {type: Schema.Types.ObjectId, ref: "User"},
    category: {type: Schema.Types.ObjectId, ref: "Category"}
}, {timestamps: true});


// 👇 Explicitly cast to Model<IBlog> to fix `.find()` typing issues
const Blog: Model<IBlog> = models.Blog || model<IBlog>("Blog", blogSchema);

export default Blog;