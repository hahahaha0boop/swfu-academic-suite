const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const output = fs.createWriteStream(path.join(__dirname, 'swfu-academic-suite.xpi'));
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✅ XPI 文件已生成: ${archive.pointer()} 字节`);
});

archive.on('error', (err) => { throw err; });

archive.pipe(output);

// 添加 addon 目录（含编译后的 JS 文件）
archive.directory(path.join(__dirname, '../addon/'), false);

archive.finalize();