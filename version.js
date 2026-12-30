// node version.js: antes de publicar, pone en sw.js la versión que corresponde al contenido de los archivos.
const fs = require('fs'), read = f => fs.readFileSync(`${__dirname}/${f == './' ? 'index.html' : f}`);
const sw = String(read('sw.js')), h = require('crypto').createHash('sha256').update(sw.replace(/VERSION = '.*'/, ''));
for (const f of sw.match(/FILES = \[(.*)\]/)[1].match(/[^', ]+/g)) h.update(read(f));
const version = h.digest('hex').slice(0, 10), now = sw.match(/VERSION = '(.*)'/)[1];
if (require.main == module) { fs.writeFileSync(`${__dirname}/sw.js`, sw.replace(/VERSION = '.*'/, `VERSION = '${version}'`)); console.log(version); }
module.exports = { version, now };
