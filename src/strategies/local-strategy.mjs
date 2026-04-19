import passport from "passport"
import { Strategy } from "passport-local"
import { mockUsers } from "../utils/constants.mjs"
import { user } from "../mongoose/schemas/user.mjs"
import { comparePassword, hashPassword } from "../utils/helpers.mjs";

passport.serializeUser((user, done) => {
  console.log("Inside Serialise user")
  console.log(user)
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  console.log("Inside Deserialiser")
  console.log(id)
  try {
    const findUser = await user.findById(id);
    if (!findUser) throw new Error('User not found');
    done(null, findUser);
  }catch (err){
      done(err, null); 
    }
})

export default passport.use(
  new Strategy({ usernameField: "username"}, async (username, password, done) => {
    console.log(username, password)
    try {
      const findUser = await user.findOne({ username });
      if (!findUser) throw new Error("User not found");
      if (!comparePassword(password, findUser.password)) throw new Error("Bad Credentials");
    done(null, findUser)
  } catch (err){
      done(err, null); 
    }
}
))