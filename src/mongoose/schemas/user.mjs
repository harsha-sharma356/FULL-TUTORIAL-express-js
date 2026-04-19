import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  username: {
    type: mongoose.Schema.Types.String,
    required: true,
    unique: true
  },
  displayName: mongoose.Schema.Types.String,
  password: {
    type: mongoose.Schema.Types.String,
    required: true
  },
})

export const user = mongoose.model("User", userSchema)