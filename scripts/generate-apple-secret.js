const fs = require('fs');
const jwt = require('jsonwebtoken');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function generateSecret() {
  console.log("--- Apple Client Secret Generator ---\n");

  try {
    const teamId = await question("Enter your Team ID (from Apple Developer Portal top right): ");
    const keyId = await question("Enter your Key ID (from the .p8 file download page): ");
    const clientId = await question("Enter your Client ID (Services ID, e.g., app.sculpta.web): ");
    const keyFilePath = await question("Enter the path to your .p8 private key file: ");

    if (!fs.existsSync(keyFilePath)) {
      console.error(`Error: File not found at ${keyFilePath}`);
      rl.close();
      return;
    }

    const privateKey = fs.readFileSync(keyFilePath, 'utf8');

    const secret = jwt.sign({}, privateKey, {
      algorithm: 'ES256',
      expiresIn: '180d', // 6 months
      audience: 'https://appleid.apple.com',
      issuer: teamId,
      subject: clientId,
      keyid: keyId,
    });

    console.log("\n--- Generated Client Secret (Valid for 6 months) ---\n");
    console.log(secret);
    console.log("\n----------------------------------------------------\n");
    console.log("Copy this secret and paste it into the Supabase Dashboard > Auth > Providers > Apple > Client Secret.");

  } catch (error) {
    console.error("Error generating secret:", error.message);
  } finally {
    rl.close();
  }
}

generateSecret();
