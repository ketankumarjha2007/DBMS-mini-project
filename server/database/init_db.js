const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

function runInit() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || 'Ketan@2007';
  const port = process.env.DB_PORT || '3306';

  console.log('🔄 Initializing campusEvents MySQL Database...');

  const mysqlCli = 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe';
  const bin = fs.existsSync(mysqlCli) ? `"${mysqlCli}"` : 'mysql';

  const sqlFiles = [
    'schema.sql',
    'indexes.sql',
    'views.sql',
    'procedures.sql',
    'triggers.sql',
    'seed.sql'
  ];

  try {
    const sourceCommands = sqlFiles
      .map(file => `SOURCE ${path.join(__dirname, file).replace(/\\/g, '/')};`)
      .join(' ');

    const command = `${bin} -h ${host} -P ${port} -u ${user} -p${password} -e "${sourceCommands}"`;
    execSync(command, { stdio: 'inherit' });
    console.log('🎉 campusEvents database successfully initialized and seeded!');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runInit();
}

module.exports = runInit;
