export default async function () { try { await import('../episodes/yandere_p4.js'); console.log('IMPORT OK'); } catch (e) { console.log('IMPORT FAIL ' + e.message); } }
