import { Schema, model, models, Document, Model } from "mongoose";

interface IUser extends Document {
  email: string;
  username: string;
  password: string;
}


const UserSchema = new Schema<IUser>({
        email: {type: String, required: true, unique: true},
        username: {type: String, required: true, unique: true},
        password: {type: String, required: true},
    },
    {
        timestamps: true
    }
)

const User: Model<IUser> = models.User || model<IUser>("User", UserSchema);


export default User;

