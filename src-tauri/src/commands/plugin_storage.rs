use super::plugins::validate_id;
use crate::storage::config::config_dir;
use std::collections::HashMap;

fn storage_file(plugin_id: &str) -> std::path::PathBuf {
    let dir = config_dir().join("plugin-data");
    std::fs::create_dir_all(&dir).ok();
    dir.join(format!("{plugin_id}.json"))
}

fn load_storage(plugin_id: &str) -> HashMap<String, String> {
    let path = storage_file(plugin_id);
    if !path.exists() {
        return HashMap::new();
    }
    let data = std::fs::read_to_string(path).unwrap_or_default();
    serde_json::from_str(&data).unwrap_or_default()
}

fn save_storage(plugin_id: &str, map: &HashMap<String, String>) -> Result<(), String> {
    let path = storage_file(plugin_id);
    let data = serde_json::to_string(map).map_err(|e| e.to_string())?;
    std::fs::write(path, data).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn plugin_storage_get(plugin_id: String, key: String) -> Result<Option<String>, String> {
    validate_id(&plugin_id)?;
    let map = load_storage(&plugin_id);
    Ok(map.get(&key).cloned())
}

#[tauri::command]
pub fn plugin_storage_set(plugin_id: String, key: String, value: String) -> Result<(), String> {
    validate_id(&plugin_id)?;
    let mut map = load_storage(&plugin_id);
    map.insert(key, value);
    save_storage(&plugin_id, &map)
}

#[tauri::command]
pub fn plugin_storage_delete(plugin_id: String, key: String) -> Result<(), String> {
    validate_id(&plugin_id)?;
    let mut map = load_storage(&plugin_id);
    map.remove(&key);
    save_storage(&plugin_id, &map)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The direct-invoke attack: `plugin_storage_get("../evil")` used to read
    /// (and set/delete used to write) outside `plugin-data/`. Get-based on
    /// purpose: at baseline it returns Ok(None) without writing anywhere, so
    /// the red run of this suite leaves no stray files behind.
    #[test]
    fn rejects_ids_that_escape_the_plugin_data_dir() {
        for id in ["../evil", "a/b", "..", "", ".", "a\\b", "a\\..\\..\\evil"] {
            assert!(
                plugin_storage_get(id.to_string(), "k".to_string()).is_err(),
                "get should reject {id:?}"
            );
        }
    }

    #[test]
    fn set_and_delete_reject_traversal_ids() {
        for id in ["../evil", "a/b", "..", ""] {
            assert!(
                plugin_storage_set(id.to_string(), "k".into(), "v".into()).is_err(),
                "set should reject {id:?}"
            );
            assert!(
                plugin_storage_delete(id.to_string(), "k".into()).is_err(),
                "delete should reject {id:?}"
            );
        }
    }

    #[test]
    fn rejects_an_over_long_id() {
        assert!(plugin_storage_set("a".repeat(65), "k".into(), "v".into()).is_err());
        assert!(plugin_storage_get("a".repeat(65), "k".into()).is_err());
    }

    /// Guards against over-blocking: every id the TS layer can legally send
    /// (pluginId.ts: /^[a-z0-9][a-z0-9._-]*$/, <=64) must keep working.
    /// get never writes; worst case it creates the empty plugin-data dir.
    #[test]
    fn accepts_ids_real_callers_use() {
        for id in ["ssh-config", "acme.theme", "my_plugin", "theme"] {
            assert!(
                plugin_storage_get(id.to_string(), "definitely-absent".into()).is_ok(),
                "should accept {id:?}"
            );
        }
    }
}
