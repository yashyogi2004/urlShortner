const CHARSET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE = 62;

function encode(num) {
  if (num === 0) return "0";

  let result = "";
  while (num > 0) {
    let rem = num % BASE;
    result = CHARSET[rem] + result;
    num = Math.floor(num / BASE);
  }
  return result;
}

module.exports = { encode };