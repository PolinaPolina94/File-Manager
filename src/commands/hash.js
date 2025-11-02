import { createReadStream } from 'fs';
import { createHash } from 'crypto';
import path from 'path';

function getAbsolutePath(currentDir, filePath) {
  return path.isAbsolute(filePath) ? filePath : path.resolve(currentDir, filePath);
}

export async function calculate(currentDir, filePath) {
  if (!filePath) {
    throw new Error('File path is required');
  }

  const absolutePath = getAbsolutePath(currentDir, filePath);

  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const readStream = createReadStream(absolutePath);

    readStream.on('data', (chunk) => {
      hash.update(chunk);
    });

    readStream.on('end', () => {
      const fileHash = hash.digest('hex');
      console.log(`SHA256 hash: ${fileHash}`);
      resolve(fileHash);
    });

    readStream.on('error', (error) => {
      reject(new Error(`Cannot calculate hash: ${error.message}`));
    });
  });
}