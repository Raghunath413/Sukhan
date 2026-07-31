import validator from "validator";

const userValidator = (data) => {

  const mandatoryFields = ["name", "email", "password"];

  const allPresent = mandatoryFields.every(
    (field) => Object.keys(data).includes(field)
  );

  if (!allPresent) {
    throw new Error("Some required fields are missing");
  }

  /* -------- NAME -------- */

  if (typeof data.name !== "string" || data.name.trim().length === 0) {
    throw new Error("Name is required");
  }

  if (data.name.length > 30) {
    throw new Error("Name cannot exceed 30 characters");
  }

  /* -------- EMAIL -------- */

  if (!validator.isEmail(data.email)) {
    throw new Error("Invalid email format");
  }

  /* -------- PASSWORD -------- */

  if (data.password.length < 6) {
    throw new Error("Password must be at least 6 characters long");
  }

};

export default userValidator;