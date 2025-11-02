import os from 'os';

export async function execute(command) {
  switch (command) {
    case '--EOL':
      showEOL();
      break;
    case '--cpus':
      showCPUs();
      break;
    case '--homedir':
      showHomeDir();
      break;
    case '--username':
      showUsername();
      break;
    case '--architecture':
      showArchitecture();
      break;
    default:
      throw new Error('Invalid OS command');
  }
}

function showEOL() {
  const eol = os.EOL === '\n' ? '\\n (LF)' : '\\r\\n (CRLF)';
  console.log(`System EOL: ${eol}`);
  console.log(`JSON: ${JSON.stringify(os.EOL)}`);
}

function showCPUs() {
  const cpus = os.cpus();
  console.log(`Overall amount of CPUs: ${cpus.length}`);
  console.log('\nCPU details:');
  
  cpus.forEach((cpu, index) => {
    console.log(`  CPU ${index + 1}:`);
    console.log(`    Model: ${cpu.model}`);
    console.log(`    Clock rate: ${(cpu.speed / 1000).toFixed(2)} GHz`);
  });
}

function showHomeDir() {
  console.log(`Home directory: ${os.homedir()}`);
}

function showUsername() {
  console.log(`System user name: ${os.userInfo().username}`);
}

function showArchitecture() {
  console.log(`CPU architecture: ${process.arch}`);
}