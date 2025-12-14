import { neon } from "@neondatabase/serverless"

// Create SQL client
export const sql = neon(process.env.DATABASE_URL!)
