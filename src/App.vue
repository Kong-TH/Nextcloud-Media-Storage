<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<script setup>
import {ref,computed,onMounted,onBeforeUnmount,nextTick,watch,provide} from 'vue'
import {eligibleSource,importIdentity,prepareImport,executeImport,sourceRoots,checkImportDestination,MAX_SOURCES} from './source-import.js'
import {resolveSelection} from './bulk-selection.js'
import {ObjectPager} from './object-pager.js'
import Icon from './components/MaterialIcon.vue'
import {selectLabel as vSelectLabel} from './select-label.js'
import SettingsPanel from './components/SettingsPanel.vue'
import {thai} from './thai.js'
import UploadPanel from './components/UploadPanel.vue'
import UploadNotice from './components/UploadNotice.vue'
import MediaPreview from './components/MediaPreview.vue'
import {api,allNodes,allBuckets,davFiles} from './api.js'
import {validName,mediaType,typeLabel} from './rules.js'
import DesignOverlays from './overlays.js'
import {tokenGroups,tokenState,matchesToken,expiryBounds,localMinute} from './token-model.js'
import {readLocation,locationHash,folderPath,InvalidLocation} from './navigation.js'
defineProps({version:{type:String,required:true}})
const root=ref(),main=ref(),toolbar=ref(),taskDialog=ref(),uploadPanel=ref()
const uploadedNode=ref(null)
const buckets=ref([]),bucket=ref(null),path=ref([]),nodes=ref([]),query=ref(''),submitted=ref(''),sort=ref('name'),bucketFilter=ref('')
const pageTotal=ref(0),pageMore=ref(false),appendLoading=ref(false),appendError=ref(''),pageChanged=ref(false)
const selectionMode=ref('loaded'),allSelection=ref(null),selectionSnapshot=ref([]),selectionProgress=ref(null),selectionError=ref(''),selectionMenu=ref(),selectionMenuOpen=ref(false)
let selectionAbort
const selection=ref([]),clipboard=ref([]),loading=ref(false),busy=ref(false),error=ref(''),status=ref(''),details=ref(null),page=ref('objects'),drawer=ref(false)
const settings=ref(null), settingsLoading=ref(false), settingsError=ref('')
const prefs=computed(()=>settings.value?.preferences)
const palettePreview = ref(null)
watch(page, () => { palettePreview.value = null })
const accentPalette = computed(() => (page.value === 'settings' && palettePreview.value) || prefs.value?.accent_palette || 'green')
const tr=(label, values={})=>{
 const text=prefs.value?.language==='th' && Object.hasOwn(thai,label) ? thai[label] : label
 return typeof text==='string' ? text.replace(/\{(\w+)\}/g,(match,key)=>values[key]??match) : text
}
provide('translate', tr)
async function loadSettings(signal){
 settingsLoading.value=true;settingsError.value=''
 try{
  const data=await api('/settings','GET',undefined,signal)
  if(!data?.preferences)throw new Error('Settings are unavailable. Try again.')
  if(!signal?.aborted)settings.value=data
 }catch(e){if(!signal?.aborted)settingsError.value=e.message}
 finally{if(!signal?.aborted)settingsLoading.value=false}
}
function applySettings(saved){settings.value={...settings.value,...saved}}
const detailFields=computed(()=>{
 const n=details.value;if(!n)return []
 const fields=[{label:'Type',icon:iconFor(n),value:typeLabel(n)},{label:'Binding',icon:n.binding_status==='available'?'check':'info',value:bindingLabel(n)},{label:'Bucket',icon:'folder',value:bucket.value?.name},{label:'Virtual path',icon:'grid_view',value:n.virtual_path,path:true}]
 if(n.binding)fields.push({label:'Original file',icon:'description',value:n.binding.last_known_path,path:true},{label:'Size',icon:'info',value:Number(n.binding.file_size).toLocaleString()+' bytes'})
 return fields
})
const task=ref(null),draft=ref(''),taskError=ref(''),destinations=ref([]),destination=ref(''),files=ref([]),filePath=ref(''),fileLoading=ref(false),chosen=ref(null),fileError=ref('')
const destinationChoices=ref([]),checkedDestinations=ref([]),addTargets=ref([]),choosingDestination=ref(false)
const allDestinationsChecked=computed(()=>destinationChoices.value.length>0&&checkedDestinations.value.length===destinationChoices.value.length)
const extraUploadParents=computed(()=>addTargets.value.slice(1).map(target=>target.id))
const sourceSelection=ref([]),importPlan=ref(null),importProgress=ref(null),importReview=ref(false),importModes=ref({}),importWriting=ref(false),importReviewLimit=ref(25)
const importTargets=ref([])
const importSavedCount=computed(()=>importTargets.value.reduce((count,target)=>count+target.plan.created.size,0))
const importTotal=computed(()=>importTargets.value.reduce((count,target)=>count+target.plan.entries.length,0))
const importPreview=computed(()=>importTargets.value.flatMap(target=>target.plan.entries.map(entry=>({key:target.id+':'+entry.source.id,source:entry.source,virtualPath:(importTargets.value.length>1?target.name+' / ':'')+entry.virtualPath.replace(/^\//,importTargets.value.length>1?'':'/')}))))
const importRoots=computed(()=>sourceRoots(sourceSelection.value))
const importFolders=computed(()=>importRoots.value.filter(s=>s.folder))
const currentFolderLabel=computed(()=>[bucket.value?.name,...path.value.map(p=>p.name)].filter(Boolean).join(' / '))
const importDestination=computed(()=>addTargets.value.length?addTargets.value.map(target=>target.name).join(' · '):currentFolderLabel.value)
const importButton=computed(()=>busy.value?(importProgress.value?.stage==='Adding'?'Adding…':'Preparing…'):importWriting.value?'Retry import':importPlan.value?'Add '+importTotal.value+' references':importReview.value?'Prepare import':importFolders.value.length?'Review selected':'Add selected')
async function importFocus(){await nextTick();document.getElementById('import-review-heading')?.focus()}
function editImportChoices(){if(busy.value||importWriting.value)return;importPlan.value=null;importTargets.value=[];taskError.value='';importReviewLimit.value=25;importFocus()}
function backToPicker(){if(busy.value||importWriting.value)return;importReview.value=false;importPlan.value=null;importTargets.value=[];taskError.value='';nextTick(()=>document.getElementById('picker-select-all')?.focus())}
function moreImportRows(){importReviewLimit.value=Math.min(importReviewLimit.value+25,Math.max(importFolders.value.length,importTotal.value))}
async function preflightImport(plan,target,signal){
 await checkImportDestination(plan,target,(scope,pageSignal)=>api('/nodes?'+new URLSearchParams(Object.fromEntries(Object.entries(scope).filter(([,v])=>v!==null))),'GET',undefined,pageSignal),signal)
}
let importAbort
const pickerEligible=computed(()=>files.value.filter(eligibleSource))
const pickerAll=computed(()=>pickerEligible.value.length>0&&pickerEligible.value.every(f=>sourceSelection.value.some(s=>s.id===f.id)))
const pickerSingle=computed(()=>sourceSelection.value.length===1&&!sourceSelection.value[0].folder)
function pickerSelected(f){return sourceSelection.value.some(s=>s.id===f.id)}
function toggleSource(f){
 if(busy.value||importPlan.value||!eligibleSource(f))return
 if(pickerSelected(f))sourceSelection.value=sourceSelection.value.filter(s=>s.id!==f.id)
 else if(sourceSelection.value.length<MAX_SOURCES)sourceSelection.value.push(f)
 else {taskError.value='Choose at most 1000 sources per task.';return}
 chosen.value=pickerSingle.value?sourceSelection.value[0]:null;draft.value=chosen.value?.name??'';taskError.value=''
}
function pickerSelectAll(){
 if(busy.value||fileLoading.value||importPlan.value)return
 const ids=new Set(pickerEligible.value.map(f=>f.id))
 if(pickerAll.value)sourceSelection.value=sourceSelection.value.filter(s=>!ids.has(s.id))
 else {const next=[...new Map([...sourceSelection.value,...pickerEligible.value].map(f=>[f.id,f])).values()];if(next.length>MAX_SOURCES){taskError.value='Choose at most 1000 sources per task.';return}sourceSelection.value=next}
 chosen.value=pickerSingle.value?sourceSelection.value[0]:null;draft.value=chosen.value?.name??'';taskError.value=''
}
async function importSources(){
 if(!sourceSelection.value.length){taskError.value='Choose files or folders to add.';return}
 if(pickerSingle.value&&!validName(draft.value)){taskError.value='Use a valid display name up to 255 UTF-8 bytes.';return}
 if(importFolders.value.length&&!importReview.value){importReview.value=true;importReviewLimit.value=25;taskError.value='';importFocus();return}
 busy.value=true;taskError.value='';const controller=new AbortController();importAbort=controller
 try{
  if(!importPlan.value){
   importProgress.value={stage:'Preparing',done:0,total:null}
   const sources=sourceSelection.value.map(f=>({...f,...(pickerSingle.value?{name:draft.value}:{})}))
   const prepared=await prepareImport(sources,davFiles,controller.signal,n=>{importProgress.value={stage:'Preparing',done:n,total:null}},importModes.value)
   const targets=addTargets.value.length?addTargets.value:[{id:destination.value}]
   if(prepared.entries.length*targets.length>MAX_SOURCES)throw new Error('Add at most 1000 references across the selected destinations.')
   for(const target of targets)await preflightImport(prepared,target.id,controller.signal)
   importTargets.value=targets.map(target=>({id:target.id,name:target.name??currentFolderLabel.value,requestId:importIdentity(),plan:{...prepared,created:new Map()}}))
   importPlan.value=prepared;importReviewLimit.value=25
   if(importReview.value){importFocus();return}
  }
  const plan=importPlan.value
  if(!importWriting.value){
   for(const target of importTargets.value)await preflightImport(target.plan,target.id,controller.signal)
   importWriting.value=true
  }
  let done=0
  for(const target of importTargets.value){
   done+=await executeImport(target.plan,target.requestId,target.id,body=>api('/imports/entries','POST',body),controller.signal,saved=>{
    importProgress.value={stage:'Adding',done:done+saved,total:importTotal.value}
   })
  }
  status.value='Added '+done+' virtual reference(s). '+(plan.skipped.length?plan.skipped.length+' unsupported item(s) skipped. ':'')+(plan.covered?plan.covered+' selected descendant(s) included through their folder. ':'')+(plan.emptyFlattened?plan.emptyFlattened+' folder(s) have no supported contents to add. ':'')+'Original Nextcloud files are unchanged.'
  taskDialog.value.close();await load()
 }catch(e){taskError.value=(e.name==='AbortError'?'Stopped.':tr(e.message))+' '+importSavedCount.value+' reference(s) confirmed. '+(importPlan.value?(e.status===409?'Close this task and choose a different name or destination. Saved references are kept.':'Retry continues this task without duplicating saved references.'):'No references were created.')}
 finally{importProgress.value=null;busy.value=false}
}
const tokens=ref([]),secret=ref(''),tokenScopes=ref(['media:read']),tokenExpiry=ref(''),tokenBucket=ref('')
const managedBucket=ref(null),bucketFocusId=ref(null)
const tokenFilter=ref('all'),tokenSearch=ref(''),tokenSort=ref('expiry'),tokenClock=ref(Date.now()/1000)
const tokenBounds=ref(null),expiryError=ref(''),copyFeedback=ref(''),copying=ref(false)
let tokenClockTimer,tokenClockOffset=0
const tokenCounts=computed(()=>Object.fromEntries(tokenGroups.map(group=>[group.id,tokens.value.filter(t=>matchesToken(t,group.id,tokenClock.value)).length])))
const visibleTokens=computed(()=>tokens.value.filter(t=>matchesToken(t,tokenFilter.value,tokenClock.value)&&t.name.toLocaleLowerCase().includes(tokenSearch.value.toLocaleLowerCase())).sort((a,b)=>tokenSort.value==='name'?a.name.localeCompare(b.name):a.expires_at-b.expires_at||a.name.localeCompare(b.name)))
const expiryHelp=computed(()=>tokenBounds.value?tr('Choose a future date, no later than {date}.',{date:formatTokenDate(tokenBounds.value.max)}):'Loading the allowed expiry range…')
function formatTokenDate(seconds){return seconds?new Date(seconds*1000).toLocaleString(prefs.value?.language,{dateStyle:'medium',timeStyle:'short'}):'Never used'}
function tokenBoundary(t){return !t.folder_id?tr('All my buckets and folders'):buckets.value.find(b=>b.id===t.folder_id)?.name??tr('Restricted boundary')}
function resetTokenFilters(){tokenFilter.value='all';tokenSearch.value=''}
async function copyTokenSecret(){
 if(copying.value||!secret.value)return
 const value=secret.value;copying.value=true;copyFeedback.value=''
 try{await navigator.clipboard.writeText(value);if(task.value==='secret'&&secret.value===value)copyFeedback.value='Token copied.'}
 catch{if(task.value==='secret'&&secret.value===value){copyFeedback.value='Clipboard unavailable. Select and copy the token above.';const range=document.createRange();range.selectNodeContents(taskDialog.value.querySelector('.secret'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range)}}
 finally{copying.value=false}
}
const pathStatus=ref(''),manualPath=ref('')
const overflow=ref([]),iconsOnly=ref(false),fabLabel=ref('Add'),tokenLoading=ref(false)
let overlays,observer,listAbort,detailSerial=0,fileAbort,detailTriggerId,taskTrigger,packing=false,live=true
let routeAbort,tokenAbort,routeSerial=0,restoring=false,routeReady=false,pendingNavigation=false,displayedHash='',requestedHash='',navigationTimer
const abortEvents=new AbortController()
const actions=[
 {id:'move',label:'Move',icon:'drive_file_move',tip:'Change virtual folder only'},
 {id:'copy',label:'Copy',icon:'content_copy',tip:'Copy links, not file contents'},
 {id:'paste',label:'Paste',icon:'content_paste',tip:'Create links in this folder'},
 {id:'rename',label:'Rename',icon:'edit',tip:'Change the plugin name only'},
 {id:'add',label:'Add',icon:'add',tip:'Add',menu:'fab-menu'},
 {id:'remove',label:'Remove links',icon:'delete',tip:'Keep all original Nextcloud files'},
]
const parent=computed(()=>path.value.at(-1)?.id??bucket.value?.id)
const selectionCount=computed(()=>allSelection.value?allSelection.value.total-allSelection.value.excluded.length:selection.value.length)
const context=computed(()=>selectionCount.value>0||clipboard.value.length>0)
const showContext=computed(()=>context.value&&page.value==='objects'&&!drawer.value&&!task.value)
const showFab=computed(()=>!context.value&&page.value==='objects'&&!drawer.value&&!task.value)
const filteredBuckets=computed(()=>buckets.value.filter(b=>b.name.toLocaleLowerCase().includes(bucketFilter.value.toLocaleLowerCase())))
const sorted=computed(()=>nodes.value)
const selectedNodes=computed(()=>[...new Map([...selectionSnapshot.value,...nodes.value].map(n=>[n.id,n])).values()].filter(n=>selection.value.includes(n.id)))
const selectChecked=computed(()=>selectionMode.value==='all'?(allSelection.value?!allSelection.value.excluded.length&&selectionCount.value>0:pageTotal.value>0&&selection.value.length===pageTotal.value):nodes.value.length>0&&nodes.value.every(isSelected))
const selectMixed=computed(()=>!selectChecked.value&&selectionCount.value>0)
function isSelected(node){return allSelection.value?!allSelection.value.excluded.includes(node.id):selection.value.includes(node.id)}
function clearSelection(){selectionError.value='';selection.value=[];allSelection.value=null;selectionSnapshot.value=[];selectionMenu.value?.close()}
function selectAll(){
 if(busy.value||loading.value||appendLoading.value||pageChanged.value||error.value)return
 if(selectChecked.value){clearSelection();return}
 applySelectionMode(selectionMode.value)
}
function applySelectionMode(mode){
 if(busy.value||loading.value||appendLoading.value||pageChanged.value||error.value||objectPager.revision===null)return
 clearSelection();selectionMode.value=mode
 if(mode==='all')allSelection.value={scope:{parent:parent.value,search:submitted.value,sort:sort.value,revision:objectPager.revision},total:pageTotal.value,excluded:[]}
 else {selection.value=nodes.value.map(n=>n.id);selectionSnapshot.value=nodes.value.map(n=>({id:n.id,name:n.name,node_type:n.node_type}))}
}
function chooseSelectionScope(mode,event){
 const reason=event.detail?.reason
 if(reason?.kind==='click-selection'||reason?.kind==='keydown'&&['Enter','Space'].includes(reason.key))applySelectionMode(mode)
}
function selectionMenuClosing(){
 // Native focus restoration can scroll a sticky anchor back to its flow position.
 const menu=selectionMenu.value,active=document.activeElement
 if(menu?.contains(active)||active===menu||active===document.body)menu.anchorElement?.focus({preventScroll:true})
}
function showSelectionMenu(event){
 overlays?.closeMenu();overlays?.hideTip(true)
 const menu=selectionMenu.value,anchor=event.currentTarget,r=anchor.getBoundingClientRect(),bounds=document.getElementById('objects').getBoundingClientRect(),rtl=getComputedStyle(root.value).direction==='rtl'
 const width=Math.min(280,bounds.width),naturalLeft=rtl?r.right-width:r.left,left=Math.max(bounds.left,Math.min(naturalLeft,bounds.right-width))
 menu.style.minWidth=menu.style.maxWidth=width+'px';menu.xOffset=(left-naturalLeft)*(rtl?-1:1);menu.anchorElement=anchor;menu.show()
}
async function prepareSelection(){
 if(!allSelection.value)return true
 busy.value=true;selectionError.value='';selectionProgress.value={done:0,total:allSelection.value.total};status.value=''
 const controller=new AbortController();selectionAbort=controller
 try{
  const rows=await resolveSelection(allSelection.value,async(scope,signal)=>{
   const params=new URLSearchParams({parent_id:scope.parent,search:scope.search,sort:scope.sort,paged:'true',limit:String(scope.limit),offset:String(scope.offset),revision:String(scope.revision)})
   return api('/nodes?'+params,'GET',undefined,signal)
  },controller.signal,(done,total)=>{selectionProgress.value={done,total}})
  if(!live)return false
  selectionSnapshot.value=rows;selection.value=rows.map(n=>n.id);allSelection.value=null;return true
 }catch(e){if(live){selectionError.value=e.message;if(e.status===409)pageChanged.value=true}return false}
 finally{selectionProgress.value=null;busy.value=false}
}
function disabled(id){return busy.value||loading.value||(id!=='add'&&(id==='paste'?!clipboard.value.length:id==='rename'?selectionCount.value!==1:!selectionCount.value))}
function iconFor(n){const type=typeLabel(n);return type==='Folder'?'folder':type==='Image'?'image':type==='Video'?'movie':'description'}
function bindingLabel(n){return n.node_type==='folder'?'—':n.binding_status==='available'?'Available':n.binding_status==='needs_rebind'?'Needs rebind':n.binding_status==='unavailable'?'Unavailable':'Checking…'}
const objectPager=new ObjectPager(async(scope,signal)=>{
 const params=new URLSearchParams({parent_id:scope.parent,search:scope.search,sort:scope.sort,paged:'true',limit:String(scope.limit),offset:String(scope.offset)})
 if(scope.revision!==null)params.set('revision',String(scope.revision))
 const data=await api('/nodes?'+params,'GET',undefined,signal)
 const media=data.nodes.filter(n=>n.node_type==='media'),hydrated=new Map()
 for(let i=0;i<media.length;i+=6){
  const rows=await Promise.all(media.slice(i,i+6).map(n=>api('/nodes/'+n.id,'GET',undefined,signal).catch(e=>{if(e.name==='AbortError')throw e;return {...n,binding_status:'unavailable'}})))
  if(signal.aborted)throw new DOMException('Aborted','AbortError')
  rows.forEach(n=>hydrated.set(n.id,n))
 }
 return {...data,nodes:data.nodes.map(n=>hydrated.get(n.id)??n)}
},state=>{
 if(!live)return
 nodes.value=state.rows;pageTotal.value=state.total;pageMore.value=state.more
 loading.value=state.loading&&!state.rows.length;appendLoading.value=state.loading&&!!state.rows.length
 error.value=!state.rows.length?state.error?.message??'':'';appendError.value=state.rows.length?state.error?.message??'':'';pageChanged.value=state.error?.status===409
})
async function load(){
 if(!parent.value)return
 const promise=objectPager.reset({parent:parent.value,search:submitted.value,sort:sort.value,limit:prefs.value?.page_size??25})
 listAbort={abort:()=>objectPager.cancel()}
 await promise;await nextTick();checkObjectEnd()
}
function reloadObjects(){clearSelection();document.getElementById('main-scroll').scrollTop=0;rememberScroll();load()}
async function loadMore(){
 if(page.value!=='objects'||busy.value||loading.value||appendLoading.value||!pageMore.value||pageChanged.value)return
 await objectPager.next();await nextTick();checkObjectEnd()
}
function checkObjectEnd(){
 if(!live||restoring||task.value||drawer.value||!main.value?.clientWidth||page.value!=='objects'||error.value||appendError.value||busy.value||loading.value||appendLoading.value||!pageMore.value)return
 const scroller=document.getElementById('main-scroll'),end=document.getElementById('object-page-end')
 if(scroller&&end&&end.getBoundingClientRect().top<=scroller.getBoundingClientRect().bottom+32)loadMore()
}
function currentLocation(){return {page:page.value,bucket:bucket.value?.id??'',folder:path.value.at(-1)?.id??'',search:submitted.value,sort:sort.value,detail:details.value?.id??''}}
function rememberScroll(){
 if(!routeReady||restoring||pendingNavigation||displayedHash!==location.hash)return
 history.replaceState({...history.state,mediastorage:{scrollTop:document.getElementById('main-scroll')?.scrollTop??0}},'')
}
function writeLocation(mode='push'){
 const hash=locationHash(currentLocation())
 if(mode==='push'&&hash===location.hash)return
 if(mode==='push')rememberScroll()
 const state={...history.state,mediastorage:{scrollTop:mode==='replace'?history.state?.mediastorage?.scrollTop??0:0}}
 history[mode==='replace'?'replaceState':'pushState'](state,'',location.pathname+location.search+hash)
 displayedHash=hash
 if(mode==='push')nextTick(()=>{document.getElementById('main-scroll').scrollTop=0})
}
function commitNavigation(mode='push'){
 if(!routeReady||pendingNavigation)return
 routeAbort?.abort();++routeSerial;restoring=false
 writeLocation(mode)
}
async function restoreLocation(refresh=true){
 if(busy.value){pendingNavigation=true;return}
 routeAbort?.abort();listAbort?.abort();tokenAbort?.abort();++detailSerial
 const controller=new AbortController(),serial=++routeSerial;routeAbort=controller;restoring=true;requestedHash=location.hash
 const route=readLocation(location.hash),scrollTop=Math.max(0,Number(history.state?.mediastorage?.scrollTop)||0)
 loading.value=true;tokenLoading.value=false;error.value='';status.value='';clearSelection();clearDetails();nodes.value=[]
 overlays?.closeMenu();overlays?.hideTip(true);closeDrawer()
 if(taskDialog.value?.open){secret.value='';taskDialog.value.close();task.value=null}
 try{
  if(refresh){const rows=await allBuckets(controller.signal);if(controller.signal.aborted||serial!==routeSerial||!live)return;buckets.value=rows}
  if(controller.signal.aborted||!live)return
  const target=buckets.value.find(b=>b.id===(route.bucket || (!location.hash.startsWith('#ms:')?prefs.value?.starting_bucket:null)))??buckets.value.find(b=>b.is_default)
  if(!target)throw new Error('No accessible default bucket. Reload and try again.')
  let restoredPath=[],notice=''
  if(route.bucket&&target.id!==route.bucket){notice='This bucket is unavailable. Showing the default bucket.';route.folder=route.detail=route.search=''}
  try{restoredPath=await folderPath(target.id,route.folder,id=>api('/nodes/'+id,'GET',undefined,controller.signal))}
  catch(e){if(e instanceof InvalidLocation||e.status===404||e.status===403){notice='This folder is unavailable in this bucket. Showing its root.';route.folder=route.detail=route.search=''}else throw e}
  if(controller.signal.aborted||!live)return
  bucket.value=target;path.value=restoredPath;query.value=submitted.value=route.search;sort.value=location.hash.startsWith('#ms:')?route.sort:prefs.value?.default_sort??route.sort;page.value=route.page
  if(route.page==='tokens'){loading.value=false;await loadTokens()}
  else if(route.page==='settings'){loading.value=false;await loadSettings(controller.signal)}
  else {
   await load()
   if(controller.signal.aborted||serial!==routeSerial||!live)return
   if(route.detail){
    try{const node=await api('/nodes/'+route.detail,'GET',undefined,controller.signal);if(controller.signal.aborted||serial!==routeSerial||!live)return;if(node.parent_id!==parent.value)throw new InvalidLocation('Details are outside the current folder.');details.value=node}
    catch(e){if(e instanceof InvalidLocation||e.status===404||e.status===403){notice='These object details are no longer available in this folder.'}else throw e}
   }
  }
  if(controller.signal.aborted||serial!==routeSerial||!live)return
  status.value=notice;writeLocation('replace');await nextTick()
  const scroller=document.getElementById('main-scroll')
  while(route.page==='objects'&&objectPager.more&&!objectPager.error&&scroller.scrollHeight<scrollTop+scroller.clientHeight&&!controller.signal.aborted){await objectPager.next();await nextTick()}
  if(controller.signal.aborted||serial!==routeSerial||!live)return
  scroller.scrollTop=scrollTop
  if(details.value)document.getElementById('close-detail')?.focus({preventScroll:true});else main.value?.focus({preventScroll:true})
 }catch(e){if(!controller.signal.aborted&&live)error.value=e.message}
 finally{if(serial===routeSerial){restoring=false;loading.value=false;layout();nextTick(checkObjectEnd)}}
}
function historyNavigation(){
 clearTimeout(navigationTimer)
 navigationTimer=setTimeout(()=>{if(!live)return;if(busy.value){pendingNavigation=true;return}if(restoring&&requestedHash===location.hash)return;restoreLocation()},0)
}
async function initialize(){
 routeAbort?.abort();const controller=new AbortController();routeAbort=controller;loading.value=true;error.value=''
 try{const [rows]=await Promise.all([allBuckets(controller.signal),loadSettings(controller.signal)]);if(controller.signal.aborted||!live)return;buckets.value=rows;routeReady=true;await restoreLocation(false)}
 catch(e){if(!controller.signal.aborted&&live){error.value=e.message;loading.value=false}}
}
function switchBucket(b){if(busy.value)return;bucket.value=b;path.value=[];clearSelection();query.value=submitted.value='';details.value=null;++detailSerial;page.value='objects';closeDrawer();tokenAbort?.abort();commitNavigation();load()}
function navigate(index){if(busy.value)return;path.value=path.value.slice(0,index+1);clearSelection();query.value=submitted.value='';details.value=null;++detailSerial;commitNavigation();load()}
function search(){if(busy.value)return;submitted.value=query.value;clearSelection();details.value=null;++detailSerial;commitNavigation();load()}
function toggle(n){if(busy.value)return;if(allSelection.value){const ids=allSelection.value.excluded;allSelection.value={...allSelection.value,excluded:ids.includes(n.id)?ids.filter(id=>id!==n.id):[...ids,n.id]}}else{selectionSnapshot.value=[...selectionSnapshot.value.filter(x=>x.id!==n.id),{id:n.id,name:n.name,node_type:n.node_type}];selection.value=selection.value.includes(n.id)?selection.value.filter(id=>id!==n.id):[...selection.value,n.id]}}
async function openNode(n,event){if(busy.value)return;if(n.node_type==='folder'){path.value.push({id:n.id,name:n.name});clearSelection();query.value=submitted.value='';details.value=null;++detailSerial;commitNavigation();load()}else await inspect(n,event?.currentTarget)}
async function loadDetails(node){
 const serial=++detailSerial
 try{const data=await api('/nodes/'+node.id);if(serial===detailSerial&&details.value)details.value=data}
 catch(e){if(serial===detailSerial&&details.value)details.value={...node,loading:false,error:e.message}}
}
async function inspect(node,owner){
 if(busy.value)return
 pathStatus.value=manualPath.value='';detailTriggerId=owner?.id;details.value={...node,loading:true};commitNavigation()
 const loadingDetail=loadDetails(node),serial=detailSerial
 await nextTick()
 if(serial===detailSerial&&details.value)document.getElementById('close-detail')?.focus({preventScroll:true})
 await loadingDetail
}
function clearDetails(){details.value=null;detailTriggerId=undefined;pathStatus.value=manualPath.value='';++detailSerial}
function closeDetails(){
 const triggerId=detailTriggerId??'inspect-node-'+details.value.id
 clearDetails();commitNavigation()
 nextTick(()=>{
  const trigger=document.getElementById(triggerId)
  const target=trigger?.getClientRects().length?trigger:main.value
  target?.focus({preventScroll:true})
 })
}
async function copyVirtualPath(){
 const file=details.value
 if(file?.loading||file?.error||file?.node_type!=='media'||!file.virtual_path)return
 const virtualPath=file.virtual_path
 pathStatus.value='';manualPath.value=''
 try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(virtualPath);if(details.value?.id===file.id)pathStatus.value='Virtual path copied. This path is relative to the displayed bucket; media URLs are not available yet.'}
 catch{if(details.value?.id===file.id){manualPath.value=virtualPath;pathStatus.value='Clipboard unavailable. Select and copy the plugin path below. This is a path within the displayed bucket.'}}
}
function cancelContext(){clearSelection();clipboard.value=[];overlays?.closeMenu();overlays?.hideTip(true);status.value='Selection and copied links cleared.';nextTick(()=>document.getElementById('fab')?.focus())}
function openMenu(id,event){if(busy.value||loading.value)return;overlays?.openMenu(document.getElementById(id),event.currentTarget)}
async function addTask(kind){
 const trigger=overlays?.menu?.trigger
 if(trigger?.id!=='toolbar-add'||kind==='folder')return startTask(kind,trigger)
 overlays.closeMenu(true)
 if(!await prepareSelection())return
 const folders=selectedNodes.value.filter(node=>node.node_type==='folder').map(({id,name})=>({id,name}))
 return startTask(kind,trigger,folders)
}
function toggleAllDestinations(){
 checkedDestinations.value=allDestinationsChecked.value?[]:destinationChoices.value.map(folder=>folder.id)
}
async function chooseAddDestinations(useCurrent){
 if(busy.value||!choosingDestination.value)return
 const targets=useCurrent
  ?[{id:destination.value,name:currentFolderLabel.value}]
  :destinationChoices.value.filter(folder=>checkedDestinations.value.includes(folder.id))
 if(!targets.length)return
 addTargets.value=targets;destination.value=targets[0].id;choosingDestination.value=false
 await nextTick()
 if(task.value==='bind')await browseFiles('',true)
 else document.getElementById('task-heading')?.focus({preventScroll:true})
}
function closeDrawer(){drawer.value=false;nextTick(()=>{if(document.getElementById('drawer')?.contains(document.activeElement))document.getElementById('open-drawer')?.focus()})}
function openDrawer(){drawer.value=true;nextTick(()=>document.getElementById('drawer').querySelector('button,md-icon-button,md-text-button')?.focus())}
function keydown(e){
 if(drawer.value&&!task.value){if(e.key==='Escape'){e.preventDefault();closeDrawer()}if(e.key==='Tab'){const tabs=[...document.getElementById('drawer').querySelectorAll('button,md-icon-button,md-text-button,input')].filter(el=>!el.disabled&&el.getClientRects().length);if(e.shiftKey&&document.activeElement===tabs[0]){e.preventDefault();tabs.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===tabs.at(-1)){e.preventDefault();tabs[0]?.focus()}}}
 if(e.key==='Escape'&&details.value&&!task.value){e.preventDefault();closeDetails()}
}
function toolbarKey(e){
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 const controls=[...toolbar.value.querySelectorAll('md-text-button,md-icon-button')].filter(el=>!el.hidden&&!el.disabled);const index=controls.indexOf(document.activeElement)
 const rtl=getComputedStyle(root.value).direction==='rtl',forward=(e.key==='ArrowRight')!==rtl
 const next=e.key==='Home'?0:e.key==='End'?controls.length-1:(index+(forward?1:-1)+controls.length)%controls.length
 e.preventDefault();controls.forEach((el,i)=>el.tabIndex=i===next?0:-1);controls[next]?.focus()
}
async function pack(){
 if(packing||!toolbar.value||!showContext.value||!main.value?.clientWidth)return;packing=true
 try{
 const bar=toolbar.value,footer=document.getElementById('library-footer'),style=getComputedStyle(footer)
 const available=footer.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-64
 // Repacking can replace the Add trigger when switching Material variants.
 if(!document.getElementById('fab-menu').hidden)overlays?.closeMenu(true)
 const active=document.activeElement,activeId=bar.contains(active)?active.id:null
 iconsOnly.value=false;await nextTick();if(!live||!showContext.value)return
 let buttons=[...bar.querySelectorAll('.toolbar-command')]
 const more=document.getElementById('more-actions')
 await Promise.all(buttons.map(b=>b.updateComplete))
 bar.classList.remove('icon-actions');buttons.forEach(b=>b.hidden=false);more.hidden=true
 const labeled=buttons.reduce((sum,b)=>sum+b.getBoundingClientRect().width,16)
 const iconMode=labeled>available;bar.classList.toggle('icon-actions',iconMode);iconsOnly.value=iconMode;await nextTick();if(!live||!showContext.value)return
 buttons=[...bar.querySelectorAll('.toolbar-command')];await Promise.all(buttons.map(b=>b.updateComplete))
 const slots=Math.floor((available-16)/48)
 const count=iconMode&&slots<actions.length?Math.max(0,slots-2):actions.length-1
 const priority=clipboard.value.length?['move','paste','copy','rename','remove']:['move','copy','rename','remove','paste']
 const shown=['add',...priority.slice(0,count)]
 const hidden=actions.filter(a=>!shown.includes(a.id));const signature=hidden.map(a=>a.id).join(',')
 if(signature!==overflow.value.map(a=>a.id).join(',')&&!document.getElementById('toolbar-menu').hidden)overlays?.closeMenu(false)
 overflow.value=hidden
 buttons.forEach((b,i)=>b.hidden=!shown.includes(actions[i].id));more.hidden=!hidden.length
 const eligible=[...buttons,more].filter(b=>!b.hidden&&!b.disabled);let focused=eligible.find(b=>b.id===activeId)??eligible.find(b=>b.tabIndex===0)??eligible[0]
 if(activeId){if(!eligible.some(b=>b.id===activeId))focused=more.hidden?eligible[0]:more;focused?.focus()}
 eligible.forEach(b=>b.tabIndex=b===focused?0:-1)
 }finally{packing=false}
}
function layout(){
 if(!root.value)return
 fabLabel.value=root.value.clientWidth<1200?'':'Add'
 const bounds=root.value.getBoundingClientRect(),rtl=getComputedStyle(root.value).direction==='rtl'
 root.value.style.setProperty('--app-top',Math.max(0,bounds.top)+'px')
 root.value.style.setProperty('--app-left',Math.max(0,bounds.left)+'px')
 root.value.style.setProperty('--app-right',Math.max(0,innerWidth-bounds.right)+'px')
 root.value.style.setProperty('--app-start',Math.max(0,rtl?innerWidth-bounds.right:bounds.left)+'px')
 root.value.style.setProperty('--app-bottom',Math.max(0,innerHeight-bounds.bottom)+'px')
 root.value.style.setProperty('--workspace-height',Math.max(0,Math.min(bounds.height,innerHeight-bounds.top))+'px')
 const scroller=document.getElementById('main-scroll');if(scroller&&main.value)main.value.style.setProperty('--scroll-gutter',Math.max(0,(scroller.offsetWidth-scroller.clientWidth)/2)+'px')
 if(root.value.clientWidth>=840&&drawer.value)closeDrawer()
 pack();overlays?.position()
}
async function browseFiles(path='',restoreFocus=false){
 fileAbort?.abort()
 const controller=new AbortController();fileAbort=controller
 filePath.value=path;fileLoading.value=true;fileError.value='';files.value=[]
 try{
  const data=await davFiles(path,controller.signal)
  if(!controller.signal.aborted)files.value=data.sort((a,b)=>Number(b.folder)-Number(a.folder)||a.name.localeCompare(b.name))
 }catch(e){if(e.name!=='AbortError')fileError.value=e.message}
 finally{
  if(fileAbort===controller){
   fileLoading.value=false
   if(restoreFocus&&!controller.signal.aborted&&live){
    await nextTick()
    document.getElementById('picker-location')?.focus({preventScroll:true})
   }
  }
 }
}
async function folderChoices(){
 destinations.value=[];const queue=buckets.value.map(b=>({id:b.id,label:b.name,depth:0}));let count=0
 while(queue.length){const entry=queue.shift();destinations.value.push(entry);if(++count>1000)throw new Error('Too many destination folders. Navigate to the destination and use Copy/Paste instead.');const data=await allNodes(entry.id);for(const n of data.nodes.filter(n=>n.node_type==='folder'))queue.push({id:n.id,label:entry.label+' / '+n.name,depth:entry.depth+1})}
}
async function startTask(kind,owner=document.activeElement,folders=[]){
 if(busy.value||loading.value)return
 selectionMenu.value?.close();taskTrigger=owner;overlays?.closeMenu();overlays?.hideTip(true);draft.value='';taskError.value='';chosen.value=null;secret.value='';copyFeedback.value='';expiryError.value='';tokenBounds.value=null;fileError.value='';sourceSelection.value=[];importPlan.value=null;importProgress.value=null;importReview.value=false;importModes.value={};importWriting.value=false;importReviewLimit.value=25;importTargets.value=[];task.value=kind
 destinationChoices.value=folders
 checkedDestinations.value=folders.map(folder=>folder.id)
 addTargets.value=[];choosingDestination.value=folders.length>0
 if(kind==='manageBucket')draft.value=managedBucket.value.name
 if(kind==='rename')draft.value=selectedNodes.value[0]?.name??''
 if(kind==='paste')draft.value=clipboard.value.length===1?clipboard.value[0].name:''
 if(kind==='folder'||kind==='bind'||kind==='bucket'||kind==='upload'){clearSelection();clipboard.value=[]}
 destination.value=parent.value;await nextTick();taskDialog.value.showModal()
 if((kind==='bind'||kind==='rebind')&&!choosingDestination.value)browseFiles()
 if(kind==='move'){
  busy.value=true
  try{
   await folderChoices();await nextTick()
   const field=document.getElementById('move-destination')
   await field.updateComplete;await Promise.all(field.options.map(option=>option.updateComplete))
   // Async option insertion can select before headline slots are ready.
   field.select(destination.value)
  }catch(e){taskError.value=e.message}finally{busy.value=false}
 }
 if(kind==='token'){
  tokenScopes.value=['media:read'];tokenBucket.value=bucket.value?.id??'';tokenExpiry.value='';busy.value=true
  try{const data=await api('/tokens?limit=1');tokenBounds.value=expiryBounds(data.policy);tokenClockOffset=data.policy.server_time-Date.now()/1000;tokenClock.value=data.policy.server_time;tokenExpiry.value=localMinute(tokenBounds.value.suggested)}
  catch(e){taskError.value=e.message}
  finally{busy.value=false}
 }
}
async function editBucket(b,event){if(busy.value||loading.value)return;managedBucket.value=b;await startTask('manageBucket',event.currentTarget)}
function confirmBucket(kind){if(busy.value||(kind==='removeBucket'&&managedBucket.value.is_default))return;taskError.value='';task.value=kind;nextTick(()=>taskDialog.value.querySelector('.dialog-actions md-text-button')?.focus())}
function bucketCancel(event){if(task.value==='upload'&&!busy.value)uploadPanel.value?.reportPartial();if(task.value==='bind'&&busy.value){event?.preventDefault();importAbort?.abort();return}if(task.value==='bind'&&importSavedCount.value){status.value=importSavedCount.value+' reference(s) saved before closing. Original files are unchanged.';load()}if(task.value==='upload'&&busy.value){event?.preventDefault();uploadPanel.value?.stop();return}if(busy.value){event?.preventDefault();return}if(['removeBucket','clearBucket'].includes(task.value)){event?.preventDefault();task.value='manageBucket';taskError.value='';nextTick(()=>document.getElementById('bucket-edit-name')?.focus());return}if(!event)taskDialog.value.close()}
function closeTask(){bucketCancel()}
function uploadPartial(node,saved,total){
 uploadedNode.value=node
 status.value=tr('Added to {saved} of {total} destinations.',{saved,total})
 load()
}
function selectOpening(event){
 selectionMenu.value?.close();overlays?.closeMenu();overlays?.hideTip(true)
 // Material Web 2.5.0 composes a public md-menu inside the select shadow root.
 // Its default focus restore scrolls sticky fields back to their flow position.
 const menu=event.currentTarget.shadowRoot?.querySelector('md-menu')
 if(menu)menu.skipRestoreFocus=true
}
function selectClosing(event){
 const field=event.currentTarget,active=document.activeElement
 if(field===active||field.contains(active)||active===document.body)field.focus({preventScroll:true})
}
function selectEscape(event){
 // Consume the option menu Escape, but let a closed field dismiss its parent.
 if(event.defaultPrevented||event.composedPath().some(el=>el.localName==='md-select-option')){event.preventDefault();event.stopPropagation()}
}
function taskEscape(event){event.preventDefault();event.stopPropagation();bucketCancel()}
function taskClosed(){fileAbort?.abort();sourceSelection.value=[];importPlan.value=null;importTargets.value=[];importProgress.value=null;importReview.value=false;importModes.value={};importWriting.value=false;importReviewLimit.value=25;task.value=null;secret.value='';copyFeedback.value='';nextTick(()=>{if(taskTrigger?.getClientRects().length)taskTrigger.focus();else if(bucketFocusId.value){const target=document.getElementById('bucket-'+bucketFocusId.value);if(target?.getClientRects().length)target.focus();else if(drawer.value)document.querySelector('#drawer .filter input')?.focus();else document.getElementById('open-drawer')?.focus();bucketFocusId.value=null}else{
 const fallback=[document.getElementById('fab'),document.getElementById('cancel-selection'),document.getElementById('close-detail'),main.value].find(element=>element?.getClientRects().length)
 fallback?.focus({preventScroll:true})
}})}
async function uploadDone(node){busy.value=false;clearSelection();uploadedNode.value=node;taskDialog.value.close();await load()}
function dismissUploadNotice(){uploadedNode.value=null;nextTick(()=>main.value?.focus({preventScroll:true}))}
async function submit(){
 if(choosingDestination.value)return
 if(task.value==='upload')return
 if(busy.value)return;const kind=task.value;taskError.value=''
 if(kind==='bind'){await importSources();return}
 if(kind==='token'){
  expiryError.value=''
  const expires=Math.floor(new Date(tokenExpiry.value).getTime()/1000)
  if(!tokenBounds.value){taskError.value='Token lifetime policy is unavailable. Close this dialog and retry.';return}
  if(!Number.isFinite(expires)||expires<=Date.now()/1000+tokenClockOffset||expires<tokenBounds.value.min||expires>tokenBounds.value.max){expiryError.value=expiryHelp.value;await nextTick();document.getElementById('token-expiry')?.focus();return}
  if(!draft.value.trim()||draft.value.trim()!==draft.value||new TextEncoder().encode(draft.value).length>100||/[\x00-\x1f\x7f]/.test(draft.value)){taskError.value='Use a token name of 1–100 UTF-8 bytes without outer spaces or control characters.';return}
  if(!tokenScopes.value.length){taskError.value='Choose at least one permission.';return}
 }
 if(['folder','bucket','rename','bind','manageBucket'].includes(kind)&&!validName(draft.value)){taskError.value='Use a name up to 255 UTF-8 bytes, without slashes, control characters or outer spaces.';return}
 if((kind==='bind'||kind==='rebind')&&!chosen.value){taskError.value='Choose an existing supported image or video.';return}
 busy.value=true;let completed=0
 try{
  if(kind==='bucket'){const b=await api('/buckets','POST',{name:draft.value});buckets.value.push(b);bucket.value=b;path.value=[];submitted.value=query.value='';closeDrawer()}
  if(kind==='manageBucket'){
   const updated=await api('/buckets/'+managedBucket.value.id,'PATCH',{name:draft.value})
   buckets.value=buckets.value.map(b=>b.id===updated.id?updated:b);if(bucket.value?.id===updated.id)bucket.value=updated
   if(!updated.name.toLocaleLowerCase().includes(bucketFilter.value.toLocaleLowerCase()))bucketFilter.value=''
   status.value='Bucket name saved.';busy.value=false;taskDialog.value.close();return
  }
  if(kind==='removeBucket'||kind==='clearBucket'){
   const target=managedBucket.value,clearing=kind==='clearBucket'
   await api('/buckets/'+target.id+(clearing?'/clear':''),clearing?'POST':'DELETE')
   if(!clearing)buckets.value=buckets.value.filter(b=>b.id!==target.id)
   clipboard.value=[]
   if(bucket.value?.id===target.id){if(!clearing)bucket.value=buckets.value.find(b=>b.is_default);path.value=[];clearSelection();details.value=null;++detailSerial;query.value=submitted.value=bucketFilter.value='';page.value='objects';closeDrawer()}
   bucketFocusId.value=bucket.value?.id;status.value=clearing?'Bucket contents cleared. Original Nextcloud files are unchanged.':'Bucket removed. Original Nextcloud files are unchanged.'
   if(page.value==='objects')await load();commitNavigation('replace');busy.value=false;taskDialog.value.close();return
  }
  if(kind==='folder')await api('/folders','POST',{name:draft.value,parent_id:parent.value})
  if(kind==='bind')await api('/bindings','POST',{name:draft.value,file_id:chosen.value.id,parent_id:parent.value})
  if(kind==='rebind'){await api('/bindings/'+details.value.id,'PATCH',{file_id:chosen.value.id});details.value=await api('/nodes/'+details.value.id)}
  if(kind==='rename'){
   const renamed=await api('/nodes/'+selection.value[0],'PATCH',{name:draft.value})
   if(details.value?.id===renamed.id){
    pathStatus.value=manualPath.value='';details.value={...details.value,...renamed,loading:true};loadDetails(details.value)
   }
  }
  if(kind==='move'||kind==='remove')for(const id of [...selection.value]){
   await api('/nodes/'+id,kind==='move'?'PATCH':'DELETE',kind==='move'?{parent_id:destination.value}:undefined)
   if(details.value?.id===id&&(kind==='remove'||destination.value!==parent.value)){clearDetails();commitNavigation('replace')}
   completed++;selection.value=selection.value.filter(x=>x!==id)
  }
  if(kind==='paste')for(const node of clipboard.value){await api('/nodes/'+node.id+'/copy','POST',{parent_id:parent.value,...(clipboard.value.length===1?{name:draft.value}:{} )});completed++}
  if(kind==='token'){const data=await api('/tokens','POST',{name:draft.value,scopes:tokenScopes.value,expires_at:Math.floor(new Date(tokenExpiry.value).getTime()/1000),folder_id:tokenBucket.value||null});secret.value=data.secret;task.value='secret';await loadTokens();return}
  clearSelection();status.value='Saved. Original Nextcloud files are unchanged.';commitNavigation();taskDialog.value.close();await load()
 }catch(e){taskError.value=(completed?completed+' item(s) saved before this error. ':'')+e.message;if(completed)await load()}
 finally{busy.value=false}
}
async function action(id,event){
 if(disabled(id))return
 overlays?.closeMenu();overlays?.hideTip(true)
 selectionMenu.value?.close()
 if(id!=='paste'&&!await prepareSelection())return
 if(id==='copy'){clipboard.value=selectedNodes.value.map(n=>({id:n.id,name:n.name}));status.value=clipboard.value.length+' reference(s) copied. Open a destination folder to paste.';return}
 await startTask(id,event?.currentTarget)
}
async function loadTokens(){
 tokenAbort?.abort();const controller=new AbortController();tokenAbort=controller;tokenLoading.value=true;error.value=''
 try{const rows=[];let offset=0;while(true){const data=await api('/tokens?limit=100&offset='+offset,'GET',undefined,controller.signal);if(controller.signal.aborted||!live)return;rows.push(...data.tokens);if(data.policy){tokenClockOffset=data.policy.server_time-Date.now()/1000;tokenClock.value=data.policy.server_time}if(data.tokens.length<100)break;offset+=100}tokens.value=rows}
 catch(e){if(!controller.signal.aborted&&live)error.value=e.message}
 finally{if(tokenAbort===controller)tokenLoading.value=false}
}
function showPage(value){if(busy.value)return;clearSelection();listAbort?.abort();tokenAbort?.abort();loading.value=false;error.value='';page.value=value;details.value=null;++detailSerial;closeDrawer();commitNavigation();if(value==='tokens')loadTokens();else if(value==='settings')loadSettings();else load()}
async function tokenAction(t,kind,event){
 if(busy.value)return
 if(kind==='rotate'){await startTask('rotate',event.currentTarget);task.value='rotate';destination.value=t.id;return}
 await startTask('revoke',event.currentTarget);destination.value=t.id
}
async function tokenConfirm(){busy.value=true;taskError.value='';try{const data=await api('/tokens/'+destination.value+(task.value==='rotate'?'/rotate':''),task.value==='rotate'?'POST':'DELETE');if(data?.secret){secret.value=data.secret;task.value='secret'}else taskDialog.value.close();await loadTokens()}catch(e){taskError.value=e.message}finally{busy.value=false}}
const titles={upload:'Upload media',manageBucket:'Edit bucket',clearBucket:'Clear bucket contents',removeBucket:'Remove bucket',folder:'New folder',bind:'Add from Nextcloud',rebind:'Rebind reference',bucket:'New bucket',rename:'Rename reference',move:'Move references',remove:'Remove links',paste:'Paste references',token:'Create API token',secret:'Save your API token',rotate:'Rotate API token',revoke:'Revoke API token'}
watch(busy,value=>{if(!value&&pendingNavigation){pendingNavigation=false;restoreLocation()}else if(!value)nextTick(checkObjectEnd)})
watch(sort,()=>{if(!restoring && page.value==='objects'){commitNavigation();load()}})
watch(tokenBucket,()=>{if(tokenBucket.value)tokenScopes.value=tokenScopes.value.filter(s=>s!=='token:manage')})
watch([showContext,showFab,details,page,drawer,selection,selectionCount,clipboard,busy],()=>nextTick(layout),{deep:false})
onMounted(async()=>{
 tokenClockTimer=setInterval(()=>{tokenClock.value=Date.now()/1000+tokenClockOffset},30000)
 overlays=new DesignOverlays(root.value);observer=new ResizeObserver(()=>{layout();checkObjectEnd()});observer.observe(root.value);observer.observe(main.value);observer.observe(document.getElementById('library-footer'))
 addEventListener('resize',()=>{selectionMenu.value?.close();layout()},{signal:abortEvents.signal});document.addEventListener('keydown',keydown,{signal:abortEvents.signal});document.fonts?.ready.then(layout)
 addEventListener('popstate',historyNavigation,{signal:abortEvents.signal});addEventListener('hashchange',historyNavigation,{signal:abortEvents.signal});document.getElementById('main-scroll').addEventListener('scroll',()=>{rememberScroll();checkObjectEnd()},{passive:true,signal:abortEvents.signal})
 await initialize();layout()
})
onBeforeUnmount(()=>{importAbort?.abort();clearInterval(tokenClockTimer);clearTimeout(navigationTimer);live=false;selectionAbort?.abort();selectionMenu.value?.close();routeAbort?.abort();tokenAbort?.abort();listAbort?.abort();fileAbort?.abort();observer?.disconnect();abortEvents.abort();overlays?.closeMenu();overlays?.hideTip()})
</script>
<template>
<div id="media-design" ref="root" :data-palette="accentPalette" :lang="prefs?.language ?? 'en'">
<div class="app" :class="{'with-detail':details}">
<aside id="drawer" class="drawer" :aria-label="tr('Media Storage navigation')" :class="{'open':drawer}" :role="drawer?'dialog':undefined" :aria-modal="drawer?'true':undefined" :inert="task || undefined">
<div class="brand"><span class="brand-icon" aria-hidden="true">M</span><strong>Media Storage</strong><md-icon-button class="icon close-drawer" :aria-label="tr('Close navigation')" @click="closeDrawer" type="button"><Icon name="close" /></md-icon-button></div>
<p class="section-label">{{tr("WORKSPACE")}}</p><nav :aria-label="tr('Plugin pages')"><button class="destination" :class="{active:page==='objects'}" :aria-current="page==='objects'?'page':undefined" @click="showPage('objects')"><md-ripple :disabled="busy || loading" /><Icon name="grid_view" />{{tr("Objects")}}</button><button class="destination" :class="{active:page==='tokens'}" :aria-current="page==='tokens'?'page':undefined" @click="showPage('tokens')"><md-ripple :disabled="busy || loading" /><Icon name="key" />{{tr('API tokens')}}</button><button id="open-settings" class="destination" :class="{active:page==='settings'}" :aria-current="page==='settings'?'page':undefined" @click="showPage('settings')"><md-ripple :disabled="busy" /><Icon name="edit" />{{tr('Settings')}}</button></nav>
<section class="bucket-section" aria-labelledby="buckets-heading">
<div class="bucket-title"><h2 id="buckets-heading">{{tr("Buckets")}}</h2><md-text-button id="add-bucket" class="text" :aria-label="tr('Add bucket')" :data-tip="tr('Create a virtual bucket')" :disabled="busy || loading" @click="startTask('bucket',$event.currentTarget)" type="button"><Icon slot="icon" name="add" />{{tr("Add")}}</md-text-button></div>
<label class="search"><Icon name="search" /><span class="sr-only">{{tr("Filter buckets")}}</span><input v-model="bucketFilter" type="search" :placeholder="tr('Filter buckets')"></label>
<nav :aria-label="tr('Buckets')"><div v-for="b in filteredBuckets" :key="b.id" class="bucket-entry" :class="{active:b.id===bucket?.id}"><button :id="'bucket-'+b.id" class="destination" :aria-current="b.id===bucket?.id?'page':undefined" :disabled="busy" @click="switchBucket(b)"><md-ripple :disabled="busy || loading" /><span class="bucket-name">{{b.name}}</span></button><md-icon-button :id="'edit-bucket-'+b.id" class="edit-bucket" :aria-label="tr('Edit bucket {name}',{name:b.name})" :data-tip="tr('Edit bucket {name}',{name:b.name})" :disabled="busy || loading" type="button" @click="editBucket(b,$event)"><Icon name="edit" /></md-icon-button></div></nav><p v-if="!filteredBuckets.length && !loading">{{tr("No matching buckets")}}</p>
</section>
<div class="drawer-footer">v{{version}}</div></aside>
<button id="scrim" class="scrim" :aria-label="tr('Close navigation')" :hidden="!drawer" @click="closeDrawer"></button>
<main id="main" ref="main" tabindex="-1" :inert="drawer || undefined" :class="{'has-toolbar':showContext,'has-fab':showFab}">
<UploadNotice v-if="uploadedNode" :key="uploadedNode.id" :node="uploadedNode" @dismiss="dismissUploadNotice" />
<header class="library-navbar"><md-icon-button id="open-drawer" class="icon" :aria-label="tr('Open navigation')" :aria-expanded="drawer" aria-controls="drawer" @click="openDrawer" type="button"><Icon name="menu" /></md-icon-button><h1>{{page==='settings'?tr('Settings'):page==='tokens'?tr('API tokens'):bucket?.name??'Media Storage'}}</h1>
<form id="search-form" v-show="page==='objects'" role="search" :aria-label="tr('Current folder')" @input="!query && submitted && search()" @submit.prevent="search"><label class="search"><Icon name="search" /><span class="sr-only">{{tr("Search this folder by name")}}</span><input v-model="query" type="search" :placeholder="tr('Search this folder by name')"><md-icon-button class="icon" :aria-label="tr('Search')" :disabled="busy" type="submit"><Icon name="arrow_forward" /></md-icon-button></label></form></header>
<div id="main-scroll" class="main-scroll">
<SettingsPanel v-if="page==='settings'" :settings="settings" :buckets="buckets" :loading="settingsLoading" :error="settingsError" :translate="tr" @retry="loadSettings()" @preview-palette="palettePreview=$event" @saved="applySettings" @saving="busy=$event" />
<section v-show="page==='objects'" id="explorer">
<nav v-if="path.length" id="path-row" class="path-row" :aria-label="tr('Folder path')"><md-text-button class="text" @click="navigate(-1)" type="button">{{bucket?.name}}</md-text-button><template v-for="(p,i) in path" :key="p.id"><span aria-hidden="true">/</span><md-text-button class="text" :aria-current="i===path.length-1?'page':undefined" @click="navigate(i)" type="button">{{p.name}}</md-text-button></template></nav>
<div class="object-headers">
<div class="collection-heading"><div class="collection-summary"><h2>{{tr("Objects")}}</h2><span id="count" role="status">{{tr('{count} of {total} objects',{count:nodes.length,total:pageTotal})}}</span><strong v-if="selectionCount" id="selected-count">{{tr('{count} selected',{count:selectionCount})}}</strong><span v-if="clipboard.length" id="clipboard-count">{{tr('{count} copied',{count:clipboard.length})}}</span></div><div class="sort"><span id="object-sort-label">{{tr("Sort by")}}</span><md-outlined-select v-select-label id="object-sort" aria-labelledby="object-sort-label" :value.prop="sort" :disabled="busy" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="sort=$event.target.value"><md-select-option value="name" :selected="sort==='name'"><span slot="headline">{{tr("Name")}}</span></md-select-option><md-select-option value="type" :selected="sort==='type'"><span slot="headline">{{tr("Type")}}</span></md-select-option></md-outlined-select></div></div>
<div class="column-head">
<label class="select-all check"><input id="select-all" type="checkbox" :checked="selectChecked" :indeterminate="selectMixed" :disabled="busy || loading || appendLoading || pageChanged || !!error || !nodes.length" @change="selectAll"><span class="sr-only">{{tr('Select all: {scope}',{scope:tr(selectionMode==='all'?'All matching objects':'Loaded objects')})}}</span></label>
<div class="name-heading"><md-icon-button id="selection-scope" :aria-label="tr('Choose select-all scope: {scope}',{scope:tr(selectionMode==='all'?'All matching objects':'Loaded objects')})" aria-haspopup="listbox" :aria-expanded="selectionMenuOpen" :disabled="busy || loading || appendLoading || pageChanged || !!error" :data-tip="tr('Select-all scope: {scope}',{scope:tr(selectionMode==='all'?'All matching objects':'Loaded objects')})" @click="showSelectionMenu"><Icon name="expand_more" /></md-icon-button>
<span aria-hidden="true">{{tr("Name")}}</span></div><span class="type" aria-hidden="true">{{tr("Type")}}</span><span class="binding" aria-hidden="true">{{tr("Binding")}}</span><span aria-hidden="true"></span></div>
</div>
<md-menu ref="selectionMenu" id="selection-menu" role="listbox" :aria-label="tr('Selection scope')" positioning="popover" anchor-corner="end-start" menu-corner="start-start" no-horizontal-flip skip-restore-focus @closing="selectionMenuClosing" @opened="selectionMenuOpen=true" @closed="selectionMenuOpen=false">
<md-menu-item v-for="mode in ['loaded','all']" :key="mode" type="option" :aria-selected="selectionMode===mode" @close-menu="chooseSelectionScope(mode,$event)"><Icon slot="start" :name="selectionMode===mode?'check':'select_all'" /><span slot="headline">{{mode==='all'?tr('All matching objects'):tr('Loaded objects')}}</span><span slot="supporting-text">{{mode==='all'?tr('Include objects not yet loaded'):tr('Only objects currently loaded')}}</span></md-menu-item>
</md-menu>
<div v-if="selectionProgress" class="selection-progress" role="status"><md-linear-progress :value="selectionProgress.total?selectionProgress.done/selectionProgress.total:0" />{{tr('Preparing selection {done} / {total}…',{done:selectionProgress.done,total:selectionProgress.total})}}</div>
<div v-if="selectionError" class="selection-error error" role="alert">{{tr(selectionError)}} <md-text-button v-if="pageChanged" :disabled="busy" @click="reloadObjects">{{tr("Reload objects")}}</md-text-button></div>
<div v-if="loading && !nodes.length" class="loading" role="status"><md-circular-progress indeterminate :aria-label="tr('Loading objects')" />{{tr("Loading objects…")}}</div>
<div v-if="error" class="error" role="alert">{{tr(error)}} <md-text-button @click="initialize">{{tr("Retry")}}</md-text-button></div>

<ul id="objects" class="objects" :aria-label="tr('Objects in current folder')" :aria-busy="loading || appendLoading">
<li v-for="n in sorted" :key="n.id" class="object"><label class="check"><input type="checkbox" :aria-label="tr('Select {name}',{name:n.name})" :checked="isSelected(n)" :disabled="busy" @change="toggle(n)"></label><button :id="'open-node-'+n.id" class="object-name" :disabled="busy" @click="openNode(n,$event)"><span class="file-icon"><MediaPreview v-if="n.node_type==='media' && prefs?.show_thumbnails!==false" :node="n" /><Icon v-else :name="iconFor(n)" /></span><span class="name-copy">{{n.name}}<span class="mobile-meta">{{tr(typeLabel(n))}}<template v-if="n.node_type==='media'"> · {{tr(bindingLabel(n))}}</template></span></span></button><md-ripple class="row-ripple" :for="'open-node-'+n.id" :disabled="busy" /><span class="type">{{tr(typeLabel(n))}}</span><span class="binding" :class="{broken:n.binding_status==='needs_rebind'}">{{tr(bindingLabel(n))}}</span><md-icon-button :id="'inspect-node-'+n.id" class="icon" :aria-label="tr('Details for {name}',{name:n.name})" :data-tip="tr('Inspect this virtual reference')" :disabled="busy" @click="inspect(n,$event.currentTarget)" type="button"><Icon name="info" /></md-icon-button></li>
</ul>
<div id="object-page-end" class="object-page-end">
<div v-if="appendLoading" role="status"><md-linear-progress indeterminate :aria-label="tr('Loading more objects')" />{{tr("Loading more objects…")}}</div>
<div v-else-if="appendError" class="error" role="alert">{{tr(appendError)}} <md-text-button  :disabled="busy" @click="pageChanged?reloadObjects():loadMore()">{{pageChanged?tr('Reload objects'):tr('Retry loading more')}}</md-text-button></div>
<md-text-button v-else-if="pageMore && !loading && !error && !pageChanged" :disabled="busy" @click="loadMore">{{tr("Load more objects")}}</md-text-button>
</div>
<div v-if="!loading && !error && !nodes.length" class="empty"><Icon name="folder_open" /><h2>{{submitted?tr('No matching objects'):tr('This folder is empty')}}</h2><p>{{submitted?tr('Try another name in this folder.'):tr('Use Add to create a folder or link an existing Nextcloud file.')}}</p></div><p class="status" role="status">{{tr(status)}}</p>
</section>
<section v-if="page==='tokens'" id="tokens" :aria-busy="tokenLoading">
<p class="token-intro">{{tr("Manage access for your integrations. Token secrets are shown only once.")}}</p>
<div class="token-summaries" :aria-label="tr('Token status filters')">
<button v-for="group in tokenGroups" :key="group.id" type="button" class="token-summary" :class="{selected:tokenFilter===group.id}" :aria-pressed="tokenFilter===group.id" :disabled="tokenLoading || !!error" @click="tokenFilter=tokenFilter===group.id?'all':group.id"><md-ripple :disabled="tokenLoading || !!error" /><span>{{tr(group.label)}}</span><strong>{{tokenLoading || error?'—':tokenCounts[group.id]}}</strong><span class="summary-hint">{{tokenFilter===group.id?tr('Showing this group'):tr('Filter list')}}</span></button>
</div>
<div class="token-list-heading"><div><h2>{{tr("Access tokens")}}</h2><p v-if="!tokenLoading && !error" role="status">{{tr('{count} of {total} tokens',{count:visibleTokens.length,total:tokens.length})}}</p></div><md-filled-button id="create-token" :disabled="busy || tokenLoading" @click="startTask('token',$event.currentTarget)"><Icon slot="icon" name="add" />{{tr("Create token")}}</md-filled-button></div>
<div class="token-filters">
<md-outlined-text-field id="token-search" :label="tr('Search token names')" type="search" :value="tokenSearch" @input="tokenSearch=$event.target.value"><Icon slot="leading-icon" name="search" /></md-outlined-text-field>
<md-outlined-select v-select-label id="token-filter" :label="tr('Status')" :value.prop="tokenFilter" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="tokenFilter=$event.target.value"><md-select-option value="all" :selected="tokenFilter==='all'"><span slot="headline">{{tr("All tokens")}}</span></md-select-option><md-select-option v-for="group in tokenGroups" :key="group.id" :value="group.id" :selected="tokenFilter===group.id"><span slot="headline">{{tr(group.label)}}</span></md-select-option></md-outlined-select>
<md-outlined-select v-select-label id="token-sort" :label="tr('Sort by')" :value.prop="tokenSort" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="tokenSort=$event.target.value"><md-select-option value="expiry" :selected="tokenSort==='expiry'"><span slot="headline">{{tr("Expiration date")}}</span></md-select-option><md-select-option value="name" :selected="tokenSort==='name'"><span slot="headline">{{tr("Name")}}</span></md-select-option></md-outlined-select>
</div>
<div v-if="tokenLoading" class="loading" role="status"><md-circular-progress indeterminate />{{tr("Loading tokens…")}}</div>
<p v-if="error" class="error" role="alert">{{tr(error)}} <md-text-button @click="loadTokens">{{tr("Retry")}}</md-text-button></p>
<div v-if="!tokenLoading && !error && visibleTokens.length" class="token-columns" aria-hidden="true"><span>{{tr("Name and permissions")}}</span><span>{{tr("Status and activity")}}</span><span>{{tr("Actions")}}</span></div>
<ul v-if="!tokenLoading && !error" class="token-list" :aria-label="tr('Access tokens')"><li v-for="t in visibleTokens" :key="t.id" class="token-row">
<div class="token-copy"><h3>{{t.name}}</h3><p>{{tokenBoundary(t)}}</p><ul class="token-permissions" :aria-label="tr('Permissions')"><li v-for="scope in t.scopes" :key="scope">{{scope}}</li></ul></div>
<div class="token-activity"><span class="token-status" :class="tokenState(t,tokenClock)">{{tr(tokenState(t,tokenClock))}}</span><p>{{tr('Expires {date}',{date:formatTokenDate(t.expires_at)})}}</p><p>{{tr('Last used: {date}',{date:tr(formatTokenDate(t.last_used_at))})}}</p></div>
<div class="token-actions"><md-text-button v-if="tokenState(t,tokenClock)==='active'" :disabled="busy" :aria-label="tr('Rotate {name}',{name:t.name})" @click="tokenAction(t,'rotate',$event)">{{tr("Rotate")}}</md-text-button><md-text-button v-if="tokenState(t,tokenClock)==='active'" :disabled="busy" :aria-label="tr('Revoke {name}',{name:t.name})" @click="tokenAction(t,'revoke',$event)">{{tr("Revoke")}}</md-text-button><span v-else class="muted">{{tr("No actions")}}</span></div>
</li></ul>
<div v-if="!tokenLoading && !error && !visibleTokens.length" class="token-empty"><Icon name="key" /><h3>{{tokens.length?tr('No matching tokens'):tr('No tokens yet')}}</h3><p>{{tokens.length?tr('Try another name or status filter.'):tr('Create a token to connect your first integration.')}}</p><md-text-button v-if="tokens.length" @click="resetTokenFilters">{{tr("Clear filters")}}</md-text-button></div>
</section>
</div>
<footer id="library-footer" class="library-footer" :hidden="page!=='objects'">
<div id="selection" class="selection" :hidden="!showContext">
<div id="reference-toolbar" ref="toolbar" class="toolbar-actions" :class="{'icon-actions':iconsOnly}" role="toolbar" :aria-label="tr('Virtual reference actions')" @keydown="toolbarKey">
<component :is="iconsOnly?'md-icon-button':'md-text-button'" v-for="a in actions" :id="a.menu?'toolbar-add':'action-'+a.id" :key="a.id" class="toolbar-command"
 :class="{danger:a.id==='remove'}" :data-tip="tr(a.tip)" :aria-label="tr(a.label)" :disabled="disabled(a.id)"
 :aria-haspopup="a.menu?'menu':undefined" :aria-expanded="a.menu?'false':undefined" :aria-controls="a.menu"
 @click="a.menu?openMenu(a.menu,$event):action(a.id,$event)" type="button">
 <Icon :slot="iconsOnly?undefined:'icon'" :name="a.icon" /><span v-if="!iconsOnly" class="action-label">{{tr(a.label)}}</span>
</component>
<md-icon-button id="more-actions" class="icon" :aria-label="tr('More reference actions')" aria-haspopup="menu" aria-expanded="false" aria-controls="toolbar-menu" :data-tip="tr('More link actions')" @click="openMenu('toolbar-menu',$event)" type="button"><Icon name="expand_more" /></md-icon-button>
</div>
<md-filled-tonal-icon-button id="cancel-selection" class="icon cancel-context" :aria-label="tr('Cancel reference actions')" :data-tip="tr('Cancel selection and copied links')" :disabled="busy" @click="cancelContext" type="button"><Icon name="close" /></md-filled-tonal-icon-button>
</div>
<p v-show="page==='objects' && !showContext" class="footnote">{{tr("Removing links keeps the original files in Nextcloud.")}}</p></footer>
<div id="fab-area" class="fab-area" :hidden="!showFab"><md-fab id="fab" class="fab" :aria-label="tr('Add')" aria-haspopup="menu" aria-expanded="false" aria-controls="fab-menu" :data-tip="tr('Upload media, add a link or create a virtual folder')" :aria-disabled="loading || busy" :inert="loading || busy || undefined" @click="openMenu('fab-menu',$event)" :label="tr(fabLabel)" variant="secondary"><Icon slot="icon" name="add" /></md-fab></div>
</main>
<aside v-if="details" id="details" class="details" aria-labelledby="detail-name" :inert="drawer || undefined"><div class="detail-top"><span class="eyebrow">{{tr("OBJECT DETAILS")}}</span><md-icon-button id="close-detail" class="icon" :aria-label="tr('Close object details')" @click="closeDetails" type="button"><Icon name="close" /></md-icon-button></div><div class="detail-symbol" :class="{'has-preview':details.node_type==='media'}"><MediaPreview v-if="details.node_type==='media' && !details.loading" :key="details.id" :node="details" large /><Icon v-else :name="iconFor(details)" /></div><h2 id="detail-name">{{details.name}}</h2><p v-if="details.loading" role="status">{{tr("Loading details…")}}</p><p v-if="details.error" class="error" role="alert">{{tr(details.error)}}</p><dl v-else class="detail-facts"><div v-for="field in detailFields" :key="field.label" class="detail-fact" :class="{compact:!field.path}"><dt><Icon :name="field.icon" /><span>{{tr(field.label)}}</span></dt><dd>{{field.value}}</dd></div></dl><div class="detail-actions"><md-text-button v-if="details.node_type==='media' && !details.loading && !details.error" :disabled="busy" @click="startTask('rebind',$event.currentTarget)"><Icon slot="icon" name="edit" />{{tr("Rebind to another file")}}</md-text-button><md-text-button v-if="details.node_type==='media' && !!details.virtual_path && !details.loading && !details.error" id="copy-virtual-path" :disabled="busy" @click="copyVirtualPath"><Icon slot="icon" name="content_copy" />{{tr("Copy virtual path")}}</md-text-button></div><p v-if="pathStatus" class="link-status" role="status">{{tr(pathStatus)}}</p><label v-if="manualPath" class="detail-link">{{tr("Plugin virtual path")}}<input id="manual-virtual-path" type="text" :value="manualPath" readonly @focus="$event.target.select()"></label></aside>
</div>
<div id="fab-menu" class="action-menu" role="menu" :aria-label="tr('Add to this folder')" hidden><button role="menuitem" tabindex="-1" :data-tip="tr('Upload an image or video from your device')" @click="addTask('upload')"><md-ripple :disabled="busy || loading" /><Icon name="add" />{{tr("Upload media")}}</button><button role="menuitem" tabindex="-1" :data-tip="tr('Reference an existing Nextcloud file')" @click="addTask('bind')"><md-ripple :disabled="busy || loading" /><Icon name="add" />{{tr("Add from Nextcloud")}}</button><button role="menuitem" tabindex="-1" :data-tip="tr('Create a virtual folder')" @click="addTask('folder')"><md-ripple :disabled="busy || loading" /><Icon name="folder" />{{tr("New folder")}}</button></div>
<div id="toolbar-menu" class="action-menu" role="menu" :aria-label="tr('More virtual reference actions')" hidden><button v-for="a in overflow" :key="a.id" role="menuitem" tabindex="-1" :aria-disabled="disabled(a.id)" :data-tip="tr(a.tip)" :class="{danger:a.id==='remove'}" @click="action(a.id,$event)"><md-ripple :disabled="disabled(a.id)" /><Icon :name="a.icon" />{{tr(a.label)}}</button></div>
<dialog id="task" ref="taskDialog" :class="{'upload-task':task==='upload'&&!choosingDestination}" :aria-label="tr(titles[task])" @close="taskClosed" @cancel="bucketCancel($event)" @keydown.esc="taskEscape"><form @submit.prevent="task==='rotate'||task==='revoke'?tokenConfirm():submit()">
<h2 id="task-heading" tabindex="-1">{{tr(titles[task])}}</h2>
<template v-if="choosingDestination">
 <div class="picker-navigation">
  <md-icon-button id="select-add-destinations" type="button"
   :aria-label="tr('Select all folders')" :aria-pressed="allDestinationsChecked"
   :data-tip="tr(allDestinationsChecked?'Deselect all folders':'Select all folders')" @click="toggleAllDestinations">
   <Icon :name="allDestinationsChecked?'check':'select_all'" />
  </md-icon-button>
  <span id="destination-list-label" class="picker-location">{{tr('Selected folders')}}</span>
 </div>
 <ul class="file-picker add-destination-list" aria-labelledby="destination-list-label">
  <li v-for="folder in destinationChoices" :key="folder.id">
   <label class="picker-multi-row destination-row">
    <span class="check"><input v-model="checkedDestinations" type="checkbox" :value="folder.id"></span>
    <span class="destination-folder" :class="{chosen:checkedDestinations.includes(folder.id)}">
     <md-ripple />
     <Icon name="folder" />{{folder.name}}
    </span>
   </label>
  </li>
 </ul>
 <p role="status">{{tr('{count} selected',{count:checkedDestinations.length})}}</p>
 <div class="dialog-actions">
  <md-text-button type="button" @click="closeTask">{{tr('Cancel')}}</md-text-button>
  <md-outlined-button id="add-destination-current" type="button" :title="currentFolderLabel" @click="chooseAddDestinations(true)">{{tr('Use current folder')}}</md-outlined-button>
  <md-filled-button id="confirm-add-destinations" type="button" :disabled="!checkedDestinations.length" @click="chooseAddDestinations(false)">{{tr('Use selected folders')}}</md-filled-button>
 </div>
</template>
<template v-else>
<p v-if="task==='upload'&&addTargets.length" class="import-target">{{tr('Destination: {folder}',{folder:importDestination})}}</p>
<UploadPanel v-if="task==='upload'" ref="uploadPanel" :parent="destination" :additional-parents="extraUploadParents" :show-destination="!addTargets.length" @busy="busy=$event" @done="uploadDone" @partial="uploadPartial" @close="closeTask" /><template v-if="task==='manageBucket'"><md-outlined-text-field id="bucket-edit-name" :label="tr('Bucket name')" required :value="draft" :disabled="busy" :supporting-text="tr('Required. Up to 255 UTF-8 bytes.')" @input="draft=$event.target.value" /><div class="bucket-management"><h3>{{tr("Manage contents")}}</h3><p>{{tr("These actions affect virtual folders and links only. Original Nextcloud files stay in place.")}}</p><md-text-button id="bucket-clear" type="button" :disabled="busy" @click="confirmBucket('clearBucket')"><Icon slot="icon" name="folder_open" />{{tr("Clear contents")}}</md-text-button><md-text-button id="bucket-delete" type="button" :disabled="busy || managedBucket?.is_default" @click="confirmBucket('removeBucket')"><Icon slot="icon" name="delete" />{{tr("Delete bucket")}}</md-text-button><p v-if="managedBucket?.is_default" id="default-bucket-help">{{tr("The default bucket can be renamed or cleared, but cannot be deleted.")}}</p></div></template>
<p v-if="task==='clearBucket'">{{tr('Clear all virtual folders and links inside “{bucket}”? The bucket is kept. Original Nextcloud files and links in other buckets are kept.',{bucket:managedBucket?.name})}}</p><p v-if="task==='removeBucket'">{{tr('Remove bucket “{bucket}” and all virtual folders and links inside it? Original Nextcloud files and links in other buckets are kept.',{bucket:managedBucket?.name})}}</p><p v-if="task==='remove'">{{tr('Remove {count} selected reference(s), including virtual children? Original Nextcloud files and other links are kept.',{count:selectionCount})}}</p><p v-if="task==='move'">{{tr("Choose a virtual destination. Original files stay in Nextcloud.")}}</p><p v-if="task==='paste'">{{tr("Create independent links to the same originals.")}}</p><p v-if="task==='revoke'">{{tr("This token will stop authorizing integrations immediately.")}}</p><p v-if="task==='rotate'">{{tr("A new secret will be issued. The old token remains active until you revoke it.")}}</p>
<template v-if="task==='bind'||task==='rebind'"><p v-if="addTargets.length&&!importReview" class="import-target">{{tr('Destination: {folder}',{folder:importDestination})}}</p><p>{{tr(task==='bind'?'Choose images, videos or folders. Add virtual references without moving originals.':'Choose an existing image or video. Update this reference without moving the original.')}}</p><template v-if="!importReview"><nav class="picker-navigation" :aria-label="tr('Nextcloud folders')"><md-icon-button id="picker-back" type="button" :aria-label="tr('Up one folder')" :data-tip="tr('Up one folder')" :disabled="!filePath || fileLoading || busy || !!importPlan" @click="browseFiles(filePath.split('/').slice(0,-1).join('/'),true)"><Icon name="arrow_back" class="directional" /></md-icon-button><md-icon-button id="picker-home" type="button" :aria-label="tr('Go to root folder')" :data-tip="tr('Go to root folder')" :disabled="!filePath || fileLoading || busy || !!importPlan" @click="browseFiles('',true)"><Icon name="home" /></md-icon-button><md-icon-button v-if="task==='bind'" id="picker-select-all" type="button" :aria-label="pickerAll?'Deselect this folder':'Select this folder'" :aria-pressed="pickerAll" :data-tip="tr('Select all eligible items in this folder')" :disabled="fileLoading || busy || !!importPlan || !pickerEligible.length" @click="pickerSelectAll"><Icon :name="pickerAll?'check':'select_all'" /></md-icon-button><span id="picker-location" class="picker-location" tabindex="-1" role="status" :title="filePath?'/'+filePath:undefined" :aria-label="filePath?'Current Nextcloud folder: /'+filePath:'Nextcloud files (root)'">{{filePath.split('/').at(-1) || tr('Nextcloud files')}}</span></nav><md-linear-progress v-if="fileLoading" indeterminate :aria-label="tr('Loading Nextcloud files')" /><p v-if="fileError" class="error" role="alert">{{tr(fileError)}} <md-text-button type="button" class="text" @click="browseFiles(filePath)">{{tr("Retry")}}</md-text-button></p><ul class="file-picker"><li v-for="f in files" :key="f.path" :class="{'picker-multi-row':task==='bind'}"><label v-if="task==='bind'" class="check"><input type="checkbox" :aria-label="tr('Select source {name}',{name:f.name})" :checked="pickerSelected(f)" :disabled="busy || !!importPlan || !eligibleSource(f)" @change="toggleSource(f)"></label><button type="button" :disabled="busy || !!importPlan || (!f.folder && (!mediaType(f.mime)||!f.id))" :class="{chosen:task==='bind'?pickerSelected(f):chosen?.id===f.id && !f.folder}" :aria-pressed="!f.folder?(task==='bind'?pickerSelected(f):chosen?.id===f.id):undefined" @click="f.folder?browseFiles(f.path,true):task==='bind'?toggleSource(f):(chosen=f,draft=f.name)"><md-ripple :disabled="busy || !!importPlan || (!f.folder && (!mediaType(f.mime)||!f.id))" /><Icon :name="f.folder?'folder':'image'" />{{f.name}}</button></li></ul><p v-if="task==='bind'" id="picker-count" role="status">{{tr("{count} selected",{count:sourceSelection.length})}}<template v-if="pickerSingle"> · {{tr('Selected: {name}',{name:chosen?.name})}}</template></p><p v-else-if="chosen">{{tr('Selected: {name}',{name:chosen.name})}}</p><p v-if="task==='bind' && sourceSelection.some(s=>s.folder)" class="field-help">{{tr("Review how each folder is added before importing.")}}</p></template>
<section v-if="task==='bind' && importReview" class="import-review"><div class="import-review-heading"><md-icon-button v-if="!importWriting" id="import-back" type="button" :aria-label="tr('Back to source selection')" :data-tip="tr('Back to source selection')" :disabled="busy" @click="backToPicker"><Icon name="arrow_back" class="directional" /></md-icon-button><h3 id="import-review-heading" tabindex="-1">{{importPlan?tr('Review destinations'):tr('Folder choices')}}</h3></div><p class="import-target">{{tr('Destination: {folder}',{folder:importDestination})}}</p><template v-if="!importPlan"><p class="field-help">{{tr("Import contents here removes only the selected outer folder. Nested folders keep their structure.")}}</p><div class="import-review-list" @scroll="$event.target.scrollTop+$event.target.clientHeight>=$event.target.scrollHeight-24 && moreImportRows()"><div v-for="f in importFolders.slice(0,importReviewLimit)" :key="f.id" class="import-folder-choice"><span class="import-source-path">/{{f.path}}</span><md-outlined-select v-select-label :data-source-id="f.id" :label="'Add '+f.name" :value.prop="importModes[f.id] || 'keep'" :disabled="busy" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="importModes[f.id]=$event.target.value;taskError=''"><md-select-option value="keep" :selected="!importModes[f.id] || importModes[f.id]==='keep'"><span slot="headline">{{tr("Keep folder")}}</span></md-select-option><md-select-option value="contents" :selected="importModes[f.id]==='contents'"><span slot="headline">{{tr("Import contents here")}}</span></md-select-option></md-outlined-select></div><md-text-button v-if="importFolders.length>importReviewLimit" type="button" :disabled="busy" @click="moreImportRows">{{tr("Show 25 more folders")}}</md-text-button></div><p v-if="importRoots.length>importFolders.length" class="field-help">{{tr("{count} selected file(s) also added here.",{count:importRoots.length-importFolders.length})}}</p><p v-if="sourceSelection.length>importRoots.length" class="field-help">{{tr("{count} selected descendant(s) follow their ancestor's choice.",{count:sourceSelection.length-importRoots.length})}}</p></template><template v-else><p id="import-plan-count" role="status">{{tr("{total} virtual reference(s) \u00b7 {saved} saved",{total:importTotal,saved:importSavedCount})}}</p><ul class="import-review-list import-preview" @scroll="$event.target.scrollTop+$event.target.clientHeight>=$event.target.scrollHeight-24 && moreImportRows()"><li v-for="entry in importPreview.slice(0,importReviewLimit)" :key="entry.key"><Icon :name="entry.source.folder?'folder':'image'" /><span>{{entry.virtualPath}}</span></li></ul><md-text-button v-if="importTotal>importReviewLimit" type="button" :disabled="busy" @click="moreImportRows">{{tr("Show 25 more destinations")}}</md-text-button><p v-if="importPlan.emptyFlattened" class="field-help">{{tr("{count} folder(s) have no supported contents to add.",{count:importPlan.emptyFlattened})}}</p><md-text-button v-if="!importWriting" id="import-edit" type="button" :disabled="busy" @click="editImportChoices">{{tr("Edit choices")}}</md-text-button></template><p class="field-help"> {{tr("Up to 1000 source entries per task. Closing or reloading ends this task; saved references remain. Originals stay in Nextcloud.")}}</p></section><div v-if="importProgress" id="import-progress" role="status"><md-linear-progress :indeterminate="importProgress.total===null" :value="importProgress.total?importProgress.done/importProgress.total:0" :aria-label="importProgress.stage+' references'" /><p>{{importProgress.stage}} {{importProgress.done}}<template v-if="importProgress.total!==null"> of {{importProgress.total}}</template> references…</p></div><p v-if="importPlan?.skipped.length" class="field-help">{{tr("{count} unsupported item(s) skipped.",{count:importPlan.skipped.length})}}</p></template>
<label v-if="['folder','bucket','rename','bind','paste','token'].includes(task) && !(task==='paste'&&clipboard.length>1) && (task!=='bind'||(pickerSingle&&!importReview))" class="task-field">{{tr("{field} (required)",{field:tr(task==='token'?'Token name':'Name')})}}<input v-model="draft" required :disabled="busy || (task==='bind'&&!!importPlan)" autocomplete="off" :maxlength="task==='token'?100:255"></label>
<md-outlined-select v-select-label v-if="task==='move'" id="move-destination" class="task-field" :label="tr('Destination folder')" :value.prop="destination" :disabled="busy" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="destination=$event.target.value"><md-select-option v-for="d in destinations" :key="d.id" :value="d.id" :selected="destination===d.id"><span slot="headline">{{d.label}}</span></md-select-option></md-outlined-select>
<template v-if="task==='token'"><label class="task-field">{{tr("Expires (required)")}}<input id="token-expiry" v-model="tokenExpiry" type="datetime-local" required :disabled="busy || !tokenBounds" :min="tokenBounds?localMinute(tokenBounds.min):undefined" :max="tokenBounds?localMinute(tokenBounds.max):undefined" step="60" aria-describedby="token-expiry-help" :aria-invalid="!!expiryError" @input="expiryError=''"><span id="token-expiry-help" class="field-help" :class="{error:expiryError}" :role="expiryError?'alert':undefined">{{tr(expiryError || expiryHelp)}}</span></label><md-outlined-select v-select-label id="token-boundary" class="task-field" :label="tr('Access boundary')" :value.prop="tokenBucket" :disabled="busy" menu-positioning="popover" @opening="selectOpening" @closing="selectClosing" @keydown.esc="selectEscape" @change="tokenBucket=$event.target.value"><md-select-option value="" :selected="!tokenBucket"><span slot="headline">{{tr("All my buckets and folders")}}</span></md-select-option><md-select-option v-for="b in buckets" :key="b.id" :value="b.id" :selected="tokenBucket===b.id"><span slot="headline">{{b.name}}</span></md-select-option></md-outlined-select><fieldset class="scope-options"><legend>{{tr("Permissions (choose at least one)")}}</legend><label v-for="scope in ['media:read','media:manage','media:delete','token:manage']" :key="scope"><input v-model="tokenScopes" type="checkbox" :value="scope" :disabled="busy || (scope==='token:manage' && !!tokenBucket)">{{scope}}</label></fieldset></template>
<template v-if="task==='secret'"><p>{{tr("Copy this secret now. It will not be shown again after closing.")}}</p><code class="secret" tabindex="0" :aria-label="tr('API token secret')">{{secret}}</code><p v-if="copyFeedback" id="token-copy-feedback" class="field-help" role="status">{{tr(copyFeedback)}}</p></template>
<p v-if="taskError" class="error" role="alert">{{tr(taskError)}}</p><div v-if="task!=='upload'" class="dialog-actions" :class="{'secret-actions':task==='secret'}"><md-text-button type="button" :disabled="busy && task!=='bind'" @click="closeTask">{{task==='bind'&&busy?tr('Stop'):task==='bind'&&importPlan?tr('Close'):task==='secret'?tr('Done'):tr('Cancel')}}</md-text-button><md-filled-button v-if="task==='secret'" id="copy-token-secret" type="button" :disabled="copying || busy" @click="copyTokenSecret"><Icon slot="icon" name="content_copy" />{{copying?tr('Copying…'):tr('Copy token')}}</md-filled-button><md-filled-button v-if="task!=='secret'" type="button" :disabled="busy || (task==='token'&&!tokenBounds) || (task==='move'&&!destinations.length) || (task==='bind'&&(!sourceSelection.length||fileLoading))" @click="task==='rotate'||task==='revoke'?tokenConfirm():submit()">{{task==='bind'?importButton:busy?tr('Saving…'):task==='manageBucket'?tr('Save changes'):task==='clearBucket'?tr('Clear contents'):task==='removeBucket'?tr('Remove bucket'):task==='remove'?tr('Remove links'):task==='revoke'?tr('Revoke'):task==='rotate'?tr('Rotate'):tr('Save')}}</md-filled-button></div>
</template></form></dialog><div id="action-tooltip" class="action-tooltip" role="tooltip" hidden></div>
</div>
</template>
