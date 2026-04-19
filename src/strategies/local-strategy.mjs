import passport from "passport"
import { Strategy } from "passport-local"
import { mockUsers } from "../utils/constants.mjs"

passport.serializeUser((user, done) => {
  console.log("Inside Serialise user")
  console.log(user)
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  console.log("Inside Deserialiser")
  console.log(id)
  try {
    const findUser = mockUsers.find(
      user => user.id===id)
    if (!findUser) throw new Error('User not found');
    done(null, findUser);
  }catch (err){
      done(err, null); 
    }
})

export default passport.use(
  new Strategy({ usernameField: "username"}, (username, password, done) => {
    console.log(username, password)
    try {
    const findUser = mockUsers.find(
      user => user.username===username)
    if (!findUser) throw new Error('User not found');
    if (findUser.password!=password) throw new Error('Password is incorrect');
    done(null, findUser)
  } catch (err){
      done(err, null); 
    }
}
))