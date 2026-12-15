// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import {UploadDestinations} from '../../src/upload-destinations.js'
const node={id:'uploaded',name:'photo.png'},metadata={...node,binding_status:'available',binding:{nextcloud_file_id:42}}
assert.throws(()=>new UploadDestinations('',[]),/valid destination/)
assert.throws(()=>new UploadDestinations('a',Array.from({length:1000},(_,i)=>'p'+i)),/1000/)
assert.equal(new UploadDestinations('a',Array.from({length:999},(_,i)=>'p'+i)).parents.length,1000)
const single=new UploadDestinations('a',['a']);single.uploaded(node)
assert.equal(await single.finish(()=>assert.fail('Unneeded read'),()=>assert.fail('Unneeded write')),node)
const job=new UploadDestinations('a',['b','a','c','b']);job.uploaded(node)
let fail=true,reads=0;const persisted=new Map(),calls=[]
const read=async()=>{reads++;return metadata}
const write=async body=>{calls.push({...body});if(!persisted.has(body.request_id))persisted.set(body.request_id,{id:'reference-'+body.parent_id});if(body.parent_id==='c'&&fail){fail=false;throw new Error('Lost response after commit')}return persisted.get(body.request_id)}
await assert.rejects(job.finish(read,write),/Lost response/)
assert.equal(job.saved.size,2)
await job.finish(read,write)
assert.equal(job.saved.size,3);assert.equal(persisted.size,2);assert.equal(reads,1)
assert.equal(calls.filter(c=>c.parent_id==='b').length,1)
assert.equal(calls[1].request_id,calls[2].request_id)
assert.notEqual(calls[0].request_id,calls[1].request_id)
assert.ok(calls.every(c=>c.file_id===42&&c.folder===false&&c.name==='photo.png'))
for(const status of [403,404,409,503]){
 const restricted=new UploadDestinations('a',['b','c']);restricted.uploaded(node)
 await assert.rejects(restricted.finish(read,async()=>{throw Object.assign(new Error('Denied'),{status})}),e=>e.status===status)
 assert.equal(restricted.saved.size,1)
}
const unavailable=new UploadDestinations('a',['b']);unavailable.uploaded(node)
await assert.rejects(unavailable.finish(async()=>({...metadata,binding_status:'needs_rebind'}),()=>assert.fail('No writes')),/unavailable/)
const controller=new AbortController(),stopped=new UploadDestinations('a',['b','c']);stopped.uploaded(node)
await assert.rejects(stopped.finish(read,async()=>{controller.abort();return {id:'saved-before-stop'}},controller.signal),{name:'AbortError'})
assert.equal(stopped.saved.size,2)
assert.equal(stopped.saved.has('c'),false)
console.log('Multi-destination upload: deduplication, stable retry, authorization failures, unavailable source and cancellation passed.')
