export function formatFileList(files) {
  if (files.length === 0) {
    return 'Directory is empty';
  }

  const maxNameLength = Math.max(...files.map(f => f.name.length), 4);
  const maxTypeLength = Math.max(...files.map(f => f.type.length), 4);

  const header = `| ${'Name'.padEnd(maxNameLength)} | ${'Type'.padEnd(maxTypeLength)} |`;
  const separator = `|${'-'.repeat(maxNameLength + 2)}|${'-'.repeat(maxTypeLength + 2)}|`;
  
  const rows = files.map(file => 
    `| ${file.name.padEnd(maxNameLength)} | ${file.type.padEnd(maxTypeLength)} |`
  );

  return [header, separator, ...rows].join('\n');
}

export function validatePath(inputPath) {
  if (!inputPath || typeof inputPath !== 'string') {
    throw new Error('Invalid path');
  }
  return inputPath.trim();
}