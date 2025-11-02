import fs from 'fs/promises';
import { createReadStream, createWriteStream } from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';

function getAbsolutePath(currentDir, filePath) {
  return path.isAbsolute(filePath) ? filePath : path.resolve(currentDir, filePath);
}

export async function readFile(currentDir, filePath) {
  if (!filePath) {
    throw new Error('File path is required');
  }

  const absolutePath = getAbsolutePath(currentDir, filePath);
  
  return new Promise((resolve, reject) => {
    const readStream = createReadStream(absolutePath, { encoding: 'utf8' });
    let content = '';

    readStream.on('data', (chunk) => {
      content += chunk;
      process.stdout.write(chunk);
    });

    readStream.on('end', () => {
      console.log();
      resolve(content);
    });

    readStream.on('error', (error) => {
      reject(new Error(`Cannot read file: ${error.message}`));
    });
  });
}

export async function createFile(currentDir, fileName) {
  if (!fileName) {
    throw new Error('Filename is required');
  }

  const filePath = path.join(currentDir, fileName);
  
  try {
    await fs.access(filePath);
    throw new Error('File already exists');
  } catch {
    await fs.writeFile(filePath, '');
    console.log(`File created: ${fileName}`);
  }
}

export async function createDirectory(currentDir, dirName) {
  if (!dirName) {
    throw new Error('Directory name is required');
  }

  const dirPath = path.join(currentDir, dirName);
  
  try {
    await fs.mkdir(dirPath);
    console.log(`Directory created: ${dirName}`);
  } catch (error) {
    throw new Error(`Cannot create directory: ${error.message}`);
  }
}

export async function renameFile(currentDir, oldPath, newFileName) {
  if (!oldPath || !newFileName) {
    throw new Error('Both old path and new filename are required');
  }

  const absoluteOldPath = getAbsolutePath(currentDir, oldPath);
  const newPath = path.join(path.dirname(absoluteOldPath), newFileName);

  try {
    await fs.access(absoluteOldPath);
    const stats = await fs.stat(absoluteOldPath);
    if (stats.isDirectory()) {
      throw new Error('Cannot rename directory with rn command');
    }
    
    await fs.rename(absoluteOldPath, newPath);
    console.log(`File renamed to: ${newFileName}`);
  } catch (error) {
    throw new Error(`Cannot rename file: ${error.message}`);
  }
}

export async function copyFile(currentDir, sourcePath, destinationDir) {
  if (!sourcePath || !destinationDir) {
    throw new Error('Both source path and destination directory are required');
  }

  const absoluteSourcePath = getAbsolutePath(currentDir, sourcePath);
  const absoluteDestDir = getAbsolutePath(currentDir, destinationDir);
  const fileName = path.basename(absoluteSourcePath);
  const destPath = path.join(absoluteDestDir, fileName);

  try {
    const sourceStats = await fs.stat(absoluteSourcePath);
    if (sourceStats.isDirectory()) {
      throw new Error('Cannot copy directory with cp command');
    }

    try {
      await fs.access(absoluteDestDir);
    } catch {
      throw new Error('Destination directory does not exist');
    }

    const readStream = createReadStream(absoluteSourcePath);
    const writeStream = createWriteStream(destPath);

    await pipeline(readStream, writeStream);
    console.log(`File copied to: ${destPath}`);
  } catch (error) {
    throw new Error(`Cannot copy file: ${error.message}`);
  }
}

export async function moveFile(currentDir, sourcePath, destinationDir) {
  await copyFile(currentDir, sourcePath, destinationDir);
  
  const absoluteSourcePath = getAbsolutePath(currentDir, sourcePath);
  await deleteFile(currentDir, absoluteSourcePath);
  console.log(`File moved to: ${destinationDir}`);
}

export async function deleteFile(currentDir, filePath) {
  if (!filePath) {
    throw new Error('File path is required');
  }

  const absolutePath = getAbsolutePath(currentDir, filePath);

  try {
    const stats = await fs.stat(absolutePath);
    if (stats.isDirectory()) {
      throw new Error('Cannot delete directory with rm command');
    }
    
    await fs.unlink(absolutePath);
    console.log(`File deleted: ${path.basename(absolutePath)}`);
  } catch (error) {
    throw new Error(`Cannot delete file: ${error.message}`);
  }
}