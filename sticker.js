
const sharp = require("sharp");

async function criarSticker(imagem) {
  return await sharp(imagem)
    .resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .webp({ quality: 80 })
    .toBuffer();
}

module.exports = { criarSticker };
