const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', 'views');

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (full.endsWith('.ejs')) out.push(full);
  }
  return out;
}

function compileSyntax(source, filename) {
  const regex = /<%([_=-]?)([\s\S]*?)%>/g;
  let cursor = 0;
  let body = 'let __out=""; with(locals){\n';
  let match;
  while ((match = regex.exec(source))) {
    const html = source.slice(cursor, match.index);
    body += `__out += ${JSON.stringify(html)};\n`;
    const marker = match[1];
    const code = match[2];
    if (marker === '=' || marker === '-') body += `__out += (${code});\n`;
    else if (marker !== '_') body += `${code}\n`;
    cursor = match.index + match[0].length;
  }
  body += `__out += ${JSON.stringify(source.slice(cursor))};\n}\nreturn __out;`;
  try {
    // Chỉ biên dịch cú pháp, không thực thi và không cần cài package ejs.
    new Function('locals', 'include', body);
  } catch (error) {
    throw new Error(`${path.relative(root, filename)}: ${error.message}`);
  }
}

const files = walk(root);
for (const file of files) compileSyntax(fs.readFileSync(file, 'utf8'), file);
console.log(`Đã biên dịch kiểm tra cú pháp ${files.length} file EJS.`);
