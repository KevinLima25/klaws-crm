const { DatabaseSync } = require('node:sqlite')
const db = new DatabaseSync('/home/node/.n8n/database.sqlite')

const stmt = db.prepare("SELECT id, name, type, data FROM credentials_entity WHERE type LIKE '%supabase%' OR type LIKE '%httpHeaderAuth%' OR type LIKE '%google%'")
const rows = stmt.all()
for (const row of rows) {
  console.log('ID:', row.id)
  console.log('Name:', row.name)
  console.log('Type:', row.type)
  try {
    const parsed = JSON.parse(row.data)
    console.log('Data keys:', Object.keys(parsed))
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.length > 80) {
        console.log(`  ${k}: [encrypted/truncated]`)
      } else if (typeof v === 'string' && (v.includes('supabase') || v.includes('http') || v.includes('google') || v.includes('.co'))) {
        console.log(`  ${k}: ${v}`)
      } else if (k !== 'data' && k !== 'encryptedData' && k !== 'privateKey') {
        console.log(`  ${k}: ${JSON.stringify(v)}`)
      }
    }
  } catch(e) {
    console.log('Raw (first 200):', row.data.substring(0, 200))
  }
  console.log('---')
}
db.close()
