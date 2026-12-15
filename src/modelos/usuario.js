const mongoose = require("mongoose");

const esquemaUsuario = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    claveHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

const Usuario = mongoose.model("Usuario", esquemaUsuario);

module.exports = Usuario;
