export const createUserValidationSchema = {
  username: {
    isLength: {
      options: {
        min: 5,
        max: 32
      },
      errorMessage: "Username must be between 5 and 32 characters in length"
    },
    notEmpty: {
      errorMessage: "Username cannot be empty"
    },
    isString: {
      errorMessage: "Username muser be a string"
    },
  },
  displayName: {
    notEmpty: true
  },
  password: {
    notEmpty: true
  }
}