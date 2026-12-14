const fs = require('fs');
const path = require('path');

const BACKUP_FILE = path.join(__dirname, 'players_backup.json');
const TEMP_FILE = path.join(__dirname, 'players_backup.tmp.json');

function loadBackupData() {
  try {
    if (!fs.existsSync(BACKUP_FILE)) {
      return { players: {} };
    }
    const raw = fs.readFileSync(BACKUP_FILE, 'utf8').trim();
    if (!raw) return { players: {} };
    return JSON.parse(raw);
  } catch (err) {
    console.error('[AutoBackup] Failed to read backup file:', err.message);
    return { players: {} };
  }
}

function saveBackupData(data) {
  try {
    fs.writeFileSync(TEMP_FILE, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(TEMP_FILE, BACKUP_FILE);
  } catch (err) {
    console.error('[AutoBackup] Failed to save backup file:', err.message);
  }
}

function savePlayerState(playerId, stateObj) {
  if (!playerId) return;
  const data = loadBackupData();
  data.players[String(playerId)] = {
    ...stateObj,
    updatedAt: new Date().toISOString(),
    restored: false
  };
  saveBackupData(data);
}

function saveAllStates(playersMapOrArray) {
  const data = loadBackupData();
  if (Array.isArray(playersMapOrArray)) {
    for (const p of playersMapOrArray) {
      if (p && p.id) {
        data.players[String(p.id)] = {
          ...p,
          updatedAt: new Date().toISOString(),
          restored: false
        };
      }
    }
  } else if (playersMapOrArray && typeof playersMapOrArray === 'object') {
    for (const [id, p] of Object.entries(playersMapOrArray)) {
      data.players[String(id)] = {
        ...p,
        updatedAt: new Date().toISOString(),
        restored: false
      };
    }
  }
  saveBackupData(data);
}

function restorePlayerState(playerId, markRestored = true) {
  if (!playerId) return null;
  const data = loadBackupData();
  const entry = data.players[String(playerId)];
  if (!entry) return null;
  if (markRestored && entry.restored) return null;

  if (markRestored) {
    entry.restored = true;
    saveBackupData(data);
  }
  return entry;
}

function startAutoBackup(getCurrentPlayersFn, intervalMs = 30000) {
  setInterval(() => {
    try {
      const current = typeof getCurrentPlayersFn === 'function' ? getCurrentPlayersFn() : null;
      if (current) {
        saveAllStates(current);
      }
    } catch (err) {
      console.error('[AutoBackup] Interval error:', err.message);
    }
  }, intervalMs);
}

module.exports = {
  BACKUP_FILE,
  loadBackupData,
  saveBackupData,
  savePlayerState,
  saveAllStates,
  restorePlayerState,
  startAutoBackup
};
