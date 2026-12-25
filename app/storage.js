// A validated snapshot and exclusive write lock protect a shared localStorage collection.
function openBuildStore(getStorage,getLocks,key,validate){
  let raw=null,status='ready',entries=[];
  try{
    raw=getStorage().getItem(key);
    if(raw!==null){
      const list=JSON.parse(raw);
      if(!Array.isArray(list)||list.length>300)throw Error('Invalid collection');
      entries=list.map(validate);
    }
  }catch{status='unreadable'}
  return {
    entries,
    get status(){return status},
    get recovery(){return status==='unreadable'?raw:null},
    async commit(next){
      if(status!=='ready')return false;
      const expected=raw;
      try{
        // If the runtime cannot coordinate writers, keep the session in memory only.
        return await getLocks().request(key,{mode:'exclusive'},()=>{
          if(status!=='ready')return false;
          const storage=getStorage();
          if(storage.getItem(key)!==expected){status='conflict';return false}
          const encoded=JSON.stringify(next);
          storage.setItem(key,encoded);
          raw=encoded;return true;
        });
      }catch{status='unavailable';return false}
    }
  };
}
if(typeof module!=='undefined')module.exports={openBuildStore};
