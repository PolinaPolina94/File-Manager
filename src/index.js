import readline from 'readline';
import os from 'os';
import * as navigation from './commands/navigation.js';
import * as files from './commands/files.js';
import * as osCommands from './commands/os.js';
import * as hash from './commands/hash.js';
import * as compress from './commands/compress.js';

function createFileManager(username) {
  let currentDir = os.homedir();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.on('close', () => {
    showGoodbye(username);
  });

  function start() {
    console.log(`Welcome to the File Manager, ${username}!`);
    showCurrentPath(currentDir);
    prompt();
  }

  function showCurrentPath() {
    console.log(`You are currently in ${currentDir}`);
  }

  function prompt() {
    rl.question('> ', (input) => {
      processCommand(input.trim());
    });
  }

  async function processCommand(input) {
    if (input === '.exit') {
      exit();
      return;
    }

    const [command, ...args] = input.split(' ');

    try {
      switch (command) {
        case 'up':
          currentDir = await navigation.goUp(currentDir);
          break;
        case 'cd':
          currentDir = await navigation.changeDirectory(currentDir, args[0]);
          break;
        case 'ls':
          const fileList = await navigation.listFiles(currentDir);
          displayFileList(fileList);
          break;
        case 'cat':
          await files.readFile(currentDir, args[0]);
          break;
        case 'add':
          await files.createFile(currentDir, args[0]);
          break;
        case 'rn':
          await files.renameFile(currentDir, args[0], args[1]);
          break;
        case 'cp':
          await files.copyFile(currentDir, args[0], args[1]);
          break;
        case 'mv':
          await files.moveFile(currentDir, args[0], args[1]);
          break;
        case 'rm':
          await files.deleteFile(currentDir, args[0]);
          break;
        case 'mkdir':
          await files.createDirectory(currentDir, args[0]);
          break;
        case 'os':
          await osCommands.execute(args[0]);
          break;
        case 'hash':
          await hash.calculate(currentDir, args[0]);
          break;
        case 'compress':
          await compress.compress(currentDir, args[0], args[1]);
          break;
        case 'decompress':
          await compress.decompress(currentDir, args[0], args[1]);
          break;
        case '':
          break;
        default:
          console.log('Invalid input');
      }
    } catch (error) {
      console.log('Operation failed');
    }

    showCurrentPath();
    prompt();
  }

  function displayFileList(files) {
    if (files.length === 0) {
      console.log('Directory is empty');
      return;
    }

    const maxIndexLength = Math.max(files.length.toString().length, 6);
    const maxNameLength = Math.max(...files.map(f => f.name.length + 2), 6);
    const maxTypeLength = Math.max(...files.map(f => f.type.length + 2), 6);

    const topBorder = `|-${'-'.repeat(maxIndexLength)}-|-${'-'.repeat(maxNameLength)}-|-${'-'.repeat(maxTypeLength)}-|`;
    const header = `| ${'(index)'.padEnd(maxIndexLength)} | ${'Name'.padEnd(maxNameLength)} | ${'Type'.padEnd(maxTypeLength)} |`;
    const separator = `|-${'-'.repeat(maxIndexLength)}-|-${'-'.repeat(maxNameLength)}-|-${'-'.repeat(maxTypeLength)}-|`;

    console.log(topBorder);
    console.log(header);
    console.log(separator);

    files.forEach((file, index) => {
      const nameWithQuotes = `'${file.name}'`;
      const typeWithQuotes = `'${file.type}'`;
      const row = `| ${index.toString().padEnd(maxIndexLength)} | ${nameWithQuotes.padEnd(maxNameLength)} | ${typeWithQuotes.padEnd(maxTypeLength)} |`;
      console.log(row);
    });

    console.log(topBorder);
  }

  function exit() {
    rl.close();
  }

  return {
    start,
    exit
  };
}

function showGoodbye(username) {
  console.log(`\nThank you for using File Manager, ${username}, goodbye!`);
  process.exit(0);
}

function getUsername() {
  const args = process.argv;
  
  // Пробуем получить из npm конфигурации
  if (process.env.npm_config_username) {
    return process.env.npm_config_username;
  }
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg.startsWith('--username=')) {
      const username = arg.split('=')[1];
      return username || 'User';
    }
    
    if (arg === '--username' && args[i + 1]) {
      return args[i + 1];
    }
  }
  
  return 'User';
}

const username = getUsername();
const fileManager = createFileManager(username);

process.on('SIGINT', () => {
  fileManager.exit();
});

fileManager.start();