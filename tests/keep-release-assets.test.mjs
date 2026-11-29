import test from 'node:test';
import assert from 'node:assert/strict';
import {plan} from '../scripts/keep-release-assets.mjs';
test('previous release files stay for 24 hours after they stop being current',()=>{
 const h=60*60*1000,at=100*h;
 const next=plan(['_next/static/css/a.css'],{'_next/static/css/old.css':at-23*h,'_next/static/css/older.css':at-25*h,'_next/static/css/a.css':at-50*h},at);
 assert.deepEqual(next,{'_next/static/css/a.css':at,'_next/static/css/old.css':at-23*h});
});
