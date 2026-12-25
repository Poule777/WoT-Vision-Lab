const assert=require('node:assert/strict');
const {openBuildStore}=require('../app/storage.js');
const key='wot-vision-lab-1';
let raw=null,writes=0,tail=Promise.resolve();
const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,key);raw=v;writes++}};
const locks={request:(name,options,callback)=>{
  assert.equal(name,key);
  assert.equal(options.mode,'exclusive');
  const result=tail.then(callback);
  tail=result.catch(()=>{});
  return result;
}};
const validate=e=>{assert.ok(e&&typeof e.title==='string');return e};
const open=()=>openBuildStore(()=>storage,()=>locks,key,validate);
(async()=>{
  // Invalid JSON and one invalid entry both preserve the entire original value.
  for(const bad of ['{broken','[{"title":"valid"},{}]','']){
    raw=bad;
    const store=open();
    assert.equal(store.status,'unreadable');
    assert.deepEqual(store.entries,[]);
    assert.equal(store.recovery,bad);
    assert.equal(await store.commit([{title:'new'}]),false);
    assert.equal(raw,bad);
    assert.equal(writes,0);
  }
  raw=null;
  const a=open(),b=open();
  assert.deepEqual(a.entries,[]);
  // Simulate two windows that loaded the same snapshot and write concurrently.
  assert.deepEqual(await Promise.all([a.commit([{title:'A'}]),b.commit([{title:'B'}])]),[true,false]);
  assert.equal(b.status,'conflict');
  assert.equal(raw,'[{"title":"A"}]');
  assert.equal(await b.commit([]),false);
  assert.equal(await a.commit([{title:'A'},{title:'C'}]),true);
  assert.equal(raw,'[{"title":"A"},{"title":"C"}]');
  assert.equal(await a.commit([]),true);
  assert.equal(raw,'[]');
  const same=open();
  assert.deepEqual(await Promise.all([same.commit([{title:'X'}]),same.commit([{title:'Y'}])]),[true,false]);
  assert.equal(raw,'[{"title":"X"}]');
  raw='[]';
  const blocked=openBuildStore(()=>storage,()=>undefined,key,validate);
  assert.equal(await blocked.commit([{title:'D'}]),false);
  assert.equal(blocked.status,'unavailable');
  assert.equal(raw,'[]');
  const failing=openBuildStore(()=>({getItem:()=>raw,setItem:()=>{throw Error('quota')}}),()=>locks,key,validate);
  assert.equal(await failing.commit([{title:'E'}]),false);
  assert.equal(failing.status,'unavailable');
  assert.equal(raw,'[]');
  const unable=openBuildStore(()=>{throw Error('denied')},()=>locks,key,validate);
  assert.equal(unable.status,'unreadable');
  assert.equal(await unable.commit([{title:'F'}]),false);
  assert.equal(raw,'[]');
  console.log('PASS — corrupt collection, concurrent snapshots, session-only fallback, storage errors and ordinary writes');
})().catch(e=>{console.error(e);process.exitCode=1});
