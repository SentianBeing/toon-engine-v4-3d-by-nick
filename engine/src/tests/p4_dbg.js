import P, { _dbgNear } from '../episodes/yandere_p4.js';
export default async function (studio) { await P(studio, { t: 0.8, frame: 0, warm: 2 }); console.log('DBG ' + JSON.stringify(_dbgNear())); }
