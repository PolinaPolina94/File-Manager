import fs from 'fs/promises';
import path from 'path';

export async function goUp(currentDir) {
  const parentDir = path.dirname(currentDir);
  if (parentDir !== currentDir) {
    try {
      await fs.access(parentDir);
      return parentDir;
    } catch {
      throw new Error('Cannot go up');
    }
  }
  return currentDir;
}

export async function changeDirectory(currentDir, targetPath) {
  if (!targetPath) {
    throw new Error('Path is required');
  }

  const newPath = path.isAbsolute(targetPath) 
    ? targetPath 
    : path.resolve(currentDir, targetPath);

  try {
    const stats = await fs.stat(newPath);
    if (!stats.isDirectory()) {
      throw new Error('Not a directory');
    }
    return newPath;
  } catch {
    throw new Error('Directory does not exist');
  }
}

export async function listFiles(currentDir) {
  try {
    const items = await fs.readdir(currentDir, { withFileTypes: true });
    
    const files = items.map(item => ({
      name: item.name,
      type: item.isDirectory() ? 'directory' : 'file'
    }));

    const collator = new Intl.Collator('ru', {
      sensitivity: 'base',
      numeric: true,
      caseFirst: 'upper'
    });

    files.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      
      return collator.compare(a.name, b.name);
    });

    return files;
  } catch {
    throw new Error('Cannot read directory');
  }
}