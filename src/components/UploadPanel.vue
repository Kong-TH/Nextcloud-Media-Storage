<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<script setup>
import {ref,computed,onMounted,onBeforeUnmount,inject} from 'vue'
import {api,uploadFile} from '../api.js'
import {validName} from '../rules.js'
import Icon from './MaterialIcon.vue'
import {UploadDestinations} from '../upload-destinations.js'
const props=defineProps({parent:{type:String,required:true},additionalParents:{type:Array,default:()=>[]},showDestination:{type:Boolean,default:true}})
const emit=defineEmits(['busy','done','partial','close'])
const policy=ref(null),file=ref(null),name=ref(''),error=ref(''),message=ref(''),active=ref(false),progress=ref(null),attempted=ref(false),checking=ref(false)
const fileInput=ref()
const id=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('')
let controller,alive=true,destinations
const linking=ref(false),savedCount=ref(0)
const limit=computed(()=>policy.value?new Intl.NumberFormat(undefined,{maximumFractionDigits:1}).format(policy.value.max_bytes/1048576)+' MiB':'…')
async function loadPolicy(){error.value='';try{const value=await api('/uploads/policy');if(!Number.isFinite(value?.max_bytes)||!Array.isArray(value.mime_types))throw new Error('Upload policy unavailable. Retry before choosing a file.');if(alive)policy.value=value}catch(e){if(alive)error.value=e.message}}
function choose(event){file.value=event.target.files?.[0]??null;name.value=file.value?.name??'';error.value='';message.value=''}
function stop(){controller?.abort()}
function reportPartial(){if(destinations?.node)emit('partial',destinations.node,destinations.saved.size,destinations.parents.length)}
defineExpose({stop,reportPartial})
async function send(){
 if(active.value)return
 error.value='';message.value=''
 if(!file.value||!policy.value){error.value='Choose a file and wait for the upload policy.';return}
 if(!validName(name.value)){error.value='Use a display name up to 255 UTF-8 bytes without slashes or outer spaces.';return}
 if(file.value.size<1||file.value.size>policy.value.max_bytes){error.value=tr('Choose a non-empty file no larger than {limit}.',{limit:limit.value});return}
 if(file.value.type&&!policy.value.mime_types.includes(file.value.type)){error.value='Choose a supported image or video.';return}
 try{destinations??=new UploadDestinations(props.parent,props.additionalParents)}catch(e){error.value=e.message;return}
 active.value=true;attempted.value=true;emit('busy',true);progress.value=0;controller=new AbortController()
 try{
  if(!destinations.node){
   try{
    const result=await uploadFile(file.value,name.value,destinations.parents[0],id,value=>{if(alive)progress.value=value},controller.signal)
    destinations.uploaded(result.node)
   }catch(e){
    if(!alive)return
    checking.value=true;message.value='Checking upload status…'
    let result
    try{result=await api('/uploads/'+id,'GET',undefined,AbortSignal.timeout(15000))}
    catch{throw new Error('Upload status is unknown. Retry the same file to reconcile without duplicates.')}
    finally{checking.value=false}
    if(!alive)return
    if(result.state==='complete')destinations.uploaded(result.node)
    else if(result.state==='removed')throw new Error('Upload completed but its reference was removed. Add an existing-file link instead.')
    else throw e
   }
  }
  if(!alive)return
  savedCount.value=destinations.saved.size
  linking.value=destinations.parents.length>1
  await destinations.finish(node=>api('/nodes/'+node),body=>api('/imports/entries','POST',body),linking.value?controller.signal:undefined,(saved,total)=>{if(alive){savedCount.value=saved;progress.value=saved/total}})
  if(alive)emit('done',destinations.node)
 }catch(e){
  if(!alive)return
  savedCount.value=destinations.saved.size
  if(destinations.node){
   message.value=tr('Added to {saved} of {total} destinations.',{saved:savedCount.value,total:destinations.parents.length})+' '+tr('Retry continues without uploading the original again. Saved references remain.')
   error.value=e.name==='AbortError'?'':e.message
  }else{
   message.value=e.name==='AbortError'?'Transmission stopped. The server may still finish. Retry the same file to reconcile without duplicates.':''
   error.value=e.name==='AbortError'?'':e.message
  }
 }finally{if(alive){linking.value=false;checking.value=false;active.value=false;emit('busy',false)}}
}

onMounted(loadPolicy)
onBeforeUnmount(()=>{alive=false;controller?.abort()})
const tr = inject('translate', value => value)
</script>
<template>
<div class="upload-panel">
<div class="upload-content">
<p> {{tr("Add an image or video from your device. Originals are stored in your Nextcloud files under")}} <strong class="upload-storage" dir="ltr">Media Storage/YYYY-MM-DD/</strong></p>
<p id="upload-policy" class="field-help">{{tr('Maximum {limit}. JPEG, PNG, GIF, WebP, AVIF, MP4, WebM or Ogg video. Dates use your account timezone, falling back to UTC.',{limit})}}</p>
<md-text-button v-if="!policy" type="button" @click="loadPolicy">{{tr("Retry upload policy")}}</md-text-button>
<div class="upload-choice"><input id="upload-file" ref="fileInput" type="file" hidden :accept="policy?.mime_types.join(',')" :disabled="active || attempted || !policy" :aria-label="tr('Choose upload file')" @change="choose"><md-outlined-button id="choose-upload" type="button" :disabled="active || attempted || !policy" aria-describedby="upload-policy selected-upload" @click="fileInput.click()"><Icon slot="icon" name="image" />{{tr("Choose file")}}</md-outlined-button><p id="selected-upload" role="status">{{file?.name || tr('No file selected')}}</p></div>
<md-outlined-text-field id="upload-name" :label="tr('Display name')" required :value="name" :disabled="active || attempted" :supporting-text="tr('This names the virtual link; the original gets a unique storage filename.')" @input="name=$event.target.value" />
<p v-if="file" class="field-help">{{showDestination?tr('{size} bytes · Current virtual folder',{size:new Intl.NumberFormat().format(file.size)}):tr('{size} bytes · {count} destinations',{size:new Intl.NumberFormat().format(file.size),count:1+additionalParents.length})}}</p>
<div v-if="active" class="upload-progress"><md-linear-progress :value="progress??0" :indeterminate="progress===null || progress===1 || checking" :aria-label="tr('Upload progress')" /><p role="status">{{linking?tr('Adding references: {saved} of {total}',{saved:savedCount,total:1+additionalParents.length}):checking?tr('Checking upload status…'):progress===1?tr('Transfer complete. Saving in Nextcloud…'):progress===null?tr('Uploading…'):tr('Uploading: {percent}%',{percent:Math.floor(progress*100)})}}</p></div>
<p class="field-help"> {{tr("Stop cancels transmission; it cannot undo an upload already saved. Moving or removing links later keeps originals in Nextcloud.")}}</p><p v-if="attempted && !active" class="field-help"> {{tr("To choose a different file or display name, close and reopen Upload.")}}</p>
<p v-if="message && !active" role="status">{{tr(message)}}</p><p v-if="error" class="error" role="alert">{{tr(error)}}</p>
</div>
<div class="dialog-actions upload-actions"><md-text-button v-if="active" id="upload-stop" type="button" :disabled="checking" @click="stop">{{tr("Stop upload")}}</md-text-button><md-text-button v-else type="button" @click="emit('close')">{{tr("Cancel")}}</md-text-button><md-filled-button id="upload-send" type="button" :disabled="active || !file || !policy || !policy.max_bytes" @click="send">{{tr(attempted?'Retry upload':'Upload')}}</md-filled-button></div>
</div>
</template>
