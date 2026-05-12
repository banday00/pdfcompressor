use rusqlite::{Connection, Result as SqlResult};

pub fn initialize_db(conn: &Connection) -> SqlResult<()> {
    conn.execute_batch(
        "
        CREATE TABLE IF NOT EXISTS history (
            id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            input_size INTEGER NOT NULL,
            output_size INTEGER NOT NULL,
            reduction_percent REAL NOT NULL,
            preset TEXT NOT NULL,
            output_path TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_history_created_at ON history (created_at DESC);
        ",
    )?;
    Ok(())
}
