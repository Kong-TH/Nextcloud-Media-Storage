// SPDX-License-Identifier: AGPL-3.0-or-later
import {importIdentity,MAX_SOURCES} from './source-import.js'

// One physical upload, followed by independently retryable virtual references.
export class UploadDestinations {
 constructor(primary,additional=[]){
  if(!Array.isArray(additional)||[primary,...additional].some(id=>typeof id!=='string'||!id))throw new Error('Choose valid destination folders.')
  this.parents=[...new Set([primary,...additional])]
  if(this.parents.length>MAX_SOURCES)throw new Error('Add at most 1000 references across the selected destinations.')
  this.requests=new Map(this.parents.slice(1).map(parent=>[parent,importIdentity()]))
  this.saved=new Map();this.node=null;this.source=null
 }
 uploaded(node){if(!node?.id)throw new Error('Upload response is incomplete. Retry this task.');this.node=node;this.saved.set(this.parents[0],node.id)}
 async finish(read,write,signal,onProgress=()=>{}){
  const stopped=()=>{if(signal?.aborted)throw new DOMException('Upload stopped.','AbortError')}
  stopped();if(!this.node)throw new Error('Upload is not confirmed yet.')
  onProgress(this.saved.size,this.parents.length)
  if(this.parents.length===1)return this.node
  if(!this.source){
   const node=await read(this.node.id);stopped()
   if(!Number.isSafeInteger(node?.binding?.nextcloud_file_id)||node.binding.nextcloud_file_id<1||node.binding_status!=='available')throw new Error('Uploaded original is unavailable. Retry or manage it in Nextcloud.')
   this.source=node.binding.nextcloud_file_id
  }
  for(const parent of this.parents.slice(1)){
   stopped();if(this.saved.has(parent))continue
   // Keep the same request identity after a lost response. Do not abort an in-flight write.
   const result=await write({request_id:this.requests.get(parent),parent_id:parent,file_id:this.source,folder:false,name:this.node.name})
   if(!result?.id)throw new Error('Import response is incomplete. Retry this task.')
   this.saved.set(parent,result.id);onProgress(this.saved.size,this.parents.length)
  }
  stopped();return this.node
 }
}
