// ================= BOOT =================
try {
  navigator.storage && navigator.storage.persist && navigator.storage.persist();
} catch (e) {}
ensureDaily();
syncPass();
applyAppearance();
go('today');
if (S.v4seen && S.seenVer !== APP_VER && (S.xp || 0) > 0) setTimeout(whatsNew, 400);
S.seenVer = APP_VER;
save();
if (!S.v4seen) welcome();
initCloud();
setTimeout(() => {
  try {
    lpBackup();
  } catch (e) {}
}, 2500);
docCacheLoad();
setTimeout(hashOpen, 400);
addEventListener('hashchange', hashOpen);

