import { createReadStream, createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import { createBrotliCompress, createBrotliDecompress } from 'zlib';
import path from 'path';

function getAbsolutePath(currentDir, filePath) {
  return path.isAbsolute(filePath) ? filePath : path.resolve(currentDir, filePath);
}

export async function compress(currentDir, sourcePath, destinationPath) {
  if (!sourcePath || !destinationPath) {
    throw new Error('Both source and destination paths are required');
  }

  const absoluteSourcePath = getAbsolutePath(currentDir, sourcePath);
  const absoluteDestPath = getAbsolutePath(currentDir, destinationPath);

  try {
    const readStream = createReadStream(absoluteSourcePath);
    const writeStream = createWriteStream(absoluteDestPath);
    const compressStream = createBrotliCompress();

    await pipeline(readStream, compressStream, writeStream);
    console.log(`File compressed successfully: ${absoluteDestPath}`);
  } catch (error) {
    throw new Error(`Compression failed: ${error.message}`);
  }
}

export async function decompress(currentDir, sourcePath, destinationPath) {
  if (!sourcePath || !destinationPath) {
    throw new Error('Both source and destination paths are required');
  }

  const absoluteSourcePath = getAbsolutePath(currentDir, sourcePath);
  const absoluteDestPath = getAbsolutePath(currentDir, destinationPath);

  try {
    const readStream = createReadStream(absoluteSourcePath);
    const writeStream = createWriteStream(absoluteDestPath);
    const decompressStream = createBrotliDecompress();

    await pipeline(readStream, decompressStream, writeStream);
    console.log(`File decompressed successfully: ${absoluteDestPath}`);
  } catch (error) {
    throw new Error(`Decompression failed: ${error.message}`);
  }
}