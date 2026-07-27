// Try to load n8n's internal credential decryption
const path = require('path')

// Look for n8n core modules
const possiblePaths = [
  '/usr/local/lib/node_modules/n8n',
  '/home/node/node_modules/n8n',
  '/app/node_modules/n8n',
  '/home/node/.n8n/node_modules/n8n'
]

for (const p of possiblePaths) {
  try {
    const n8nPath = require.resolve(path.join(p, 'package.json'))
    console.log('n8n found at:', p)
    break
  } catch(e) {
    // not here
  }
}

// Try to require credential encryption utility
try {
  const { Credentials } = require('n8n-core')
  console.log('n8n-core Credentials available')
} catch(e) {
  console.log('n8n-core not directly available:', e.message.substring(0, 80))
}

// Try the n8n-workflow package
try {
  const { ICredentials } = require('n8n-workflow')
  console.log('n8n-workflow ICredentials available')
} catch(e) {
  console.log('n8n-workflow not available:', e.message.substring(0, 80))
}

// Check what n8n modules exist
const { execSync } = require('child_process')
try {
  const result = execSync('npm ls --depth=0 2>/dev/null', { cwd: '/home/node' }).toString()
  console.log('npm packages:', result.substring(0, 500))
} catch(e) {
  console.log('npm ls failed:', e.message.substring(0, 80))
}

// Try to find n8n-core
try {
  const corePath = require.resolve('n8n-core')
  console.log('n8n-core path:', corePath)
  
  // Try to use it to decrypt
  const { encrypt, decrypt } = require('n8n-core').Cipher
  
  const { DatabaseSync } = require('node:sqlite')
  const db = new DatabaseSync('/home/node/.n8n/database.sqlite')
  
  const stmt = db.prepare("SELECT id, name, type, data FROM credentials_entity WHERE id = '9bs0Dl1Uv7Ra12yh'")
  const rows = stmt.all()
  
  for (const row of rows) {
    console.log('Credential:', row.name)
    
    // Get encryption key from config
    const fs = require('fs')
    const config = JSON.parse(fs.readFileSync('/home/node/.n8n/config', 'utf8'))
    const encryptionKey = config.encryptionKey
    
    if (encryptionKey && encryptionKey !== 'N8N_ENCRYPTION_KEY_REMOVED') {
      try {
        const decrypted = decrypt(row.data, encryptionKey)
        console.log('Decrypted data:', decrypted)
      } catch(e) {
        console.log('Decrypt failed:', e.message.substring(0, 100))
      }
    } else {
      console.log('Encryption key is placeholder or missing, trying env var...')
      // Try to get from process.env
      const envKey = process.env.N8N_ENCRYPTION_KEY
      if (envKey && envKey.length > 10) {
        try {
          const decrypted = decrypt(row.data, envKey)
          console.log('Decrypted with env key:', decrypted)
        } catch(e) {
          console.log('Decrypt with env key failed:', e.message.substring(0, 100))
        }
      } else {
        console.log('No valid encryption key available')
      }
    }
  }
  
  db.close()
} catch(e) {
  console.log('Could not load n8n-core:', e.message.substring(0, 100))
}
