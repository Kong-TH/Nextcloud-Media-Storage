// SPDX-License-Identifier: AGPL-3.0-or-later
import {writeFile} from 'node:fs/promises'
export async function destinationChecks({send,evaluate,click,wait,check,pause,setSources,setImport,setUpload,getRows,getUploadCount}){
 const call=(path,method='GET',body)=>evaluate(`fetch('/index.php/apps/mediastorage/api/v1'+${JSON.stringify(path)},{method:${JSON.stringify(method)},headers:{requesttoken:'csrf-fixture','Content-Type':'application/json'},${body?'body:JSON.stringify('+JSON.stringify(body)+'),':''}}).then(r=>r.status===204?null:r.json())`)
 const base=await evaluate('location.origin')
 const ready=()=>wait("!document.querySelector('#task').open&&document.querySelector('#fab')?.getAttribute('aria-disabled')==='false'")
 for(const width of [1440,390]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false})
  const bucket=await call('/buckets','POST',{name:'Destinations '+width})
  const a=await call('/folders','POST',{name:'A',parent_id:bucket.id}),b=await call('/folders','POST',{name:'B',parent_id:bucket.id})
  await send('Page.navigate',{url:base+'/#ms:bucket='+bucket.id});await wait("document.querySelector('#objects input[aria-label=\"Select A\"]')&&!document.querySelector('#fab').inert")
  let escapeChecked=false
  async function open(kind){
   await click('#objects input[aria-label="Select A"]');await click('#objects input[aria-label="Select B"]')
   await wait("!document.querySelector('#selection').hidden");await pause(150);await click('#toolbar-add');await click('#fab-menu button:nth-child('+kind+')')
   await wait("!!document.querySelector('#select-add-destinations')")
   check('All candidate folders are checked on opening '+width,await evaluate("document.querySelectorAll('.add-destination-list input:checked').length===2&&document.querySelector('#select-add-destinations').getAttribute('aria-pressed')==='true'"))
   check('Destination list has only a select-all control and direct actions '+width,await evaluate("document.querySelectorAll('#task .picker-navigation md-icon-button').length===1&&!document.querySelector('#task md-radio')&&!!document.querySelector('#add-destination-current')"))
   await evaluate("document.querySelector('#select-add-destinations').focus()")
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32})
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32})
   await wait("document.querySelectorAll('.add-destination-list input:checked').length===0")
   check('Keyboard can clear all while the current folder remains available '+width,await evaluate("document.querySelector('#confirm-add-destinations').disabled&&!document.querySelector('#add-destination-current').disabled"))
   await click('.add-destination-list .destination-folder')
   check('Clicking a folder row selects just that folder '+width,await evaluate("document.querySelectorAll('.add-destination-list input:checked').length===1&&!document.querySelector('#confirm-add-destinations').disabled"))
   await click('#select-add-destinations')
   check('Select all restores both selections '+width,await evaluate("document.querySelectorAll('.add-destination-list input:checked').length===2"))
   check('Destination step fits compact and wide view '+width,await evaluate("(()=>{const d=document.querySelector('#task'),r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth})()"))
   await writeFile('/tmp/mediastorage-013-destinations-'+width+'.png',Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'))
   if(!escapeChecked){
    escapeChecked=true;const uploads=getUploadCount()
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
    await ready();check('Escape cancels destination selection without uploads '+width,getUploadCount()===uploads)
    return open(kind)
   }
   await click('#confirm-add-destinations')
  }
  await open(1);await wait("document.querySelector('#upload-file')&&!document.querySelector('#upload-file').disabled")
  const before=getUploadCount();setUpload('lost');setImport('lostOnce')
  await evaluate("(()=>{const input=document.querySelector('#upload-file'),dt=new DataTransfer();dt.items.add(new File([new Uint8Array(32)],'multi-upload.png',{type:'image/png'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()")
  await click('#upload-send');await wait("document.querySelector('#task .error')?.textContent.includes('Connection lost')");check('Partial upload keeps original and enables reference-only retry '+width,getUploadCount()===before+1&&await evaluate("!document.querySelector('#upload-send').disabled&&document.querySelector('#task').textContent.includes('without uploading the original again')"));setImport('normal');await click('#upload-send');await ready();setUpload('normal')
  const uploaded=getRows().filter(n=>[a.id,b.id].includes(n.parent_id)&&n.name==='multi-upload.png')
  check('Upload once creates a reference in each chosen folder '+width,getUploadCount()===before+1&&uploaded.length===2&&new Set(uploaded.map(n=>n.binding.nextcloud_file_id)).size===1)
  if(await evaluate("!!document.querySelector('#dismiss-upload-notice')"))await click('#dismiss-upload-notice')
  setSources('multi');setImport('lostOnce');await open(2);await wait("!!document.querySelector('.file-picker input[aria-label=\"Select source one.png\"]')")
  await click('.file-picker input[aria-label="Select source one.png"]');await click('.file-picker input[aria-label="Select source two.png"]')
  await click('#task .dialog-actions md-filled-button');await wait("!!document.querySelector('#task .error')")
  check('Lost import response keeps task retryable '+width,await evaluate("document.querySelector('#task').open&&document.querySelector('#task .dialog-actions md-filled-button').textContent.includes('Retry')"))
  setImport('normal');await click('#task .dialog-actions md-filled-button');await ready()
  check('Multi-target import retries without duplicate sibling references '+width,[a.id,b.id].every(parent=>getRows().filter(n=>n.parent_id===parent&&['one.png','two.png'].includes(n.name)).length===2))
  setSources('multi');await open(2);await wait("!!document.querySelector('.file-picker input[aria-label=\"Select source A\"]')")
  await click('.file-picker input[aria-label="Select source A"]');await click('#task .dialog-actions md-filled-button');await wait("!!document.querySelector('#import-review-heading')")
  await click('#task .dialog-actions md-filled-button');await wait("document.querySelectorAll('.import-preview li').length===8")
  check('Folder preview covers both destination trees '+width,await evaluate("document.querySelector('.import-preview').textContent.includes('A / A/Sub/deep.png')&&document.querySelector('.import-preview').textContent.includes('B / A/Sub/deep.png')"))
  await click('#task .dialog-actions md-filled-button');await ready()
  const wrappers=getRows().filter(n=>[a.id,b.id].includes(n.parent_id)&&n.name==='A'&&n.node_type==='folder')
  check('Each destination retains its own nested folder structure '+width,wrappers.length===2&&wrappers.every(wrapper=>{const sub=getRows().find(n=>n.parent_id===wrapper.id&&n.name==='Sub');return sub&&getRows().some(n=>n.parent_id===sub.id&&n.name==='deep.png')}))
  if(width===1440){
   setSources('multiLimit');await open(2);await wait("!!document.querySelector('#picker-select-all')&&!document.querySelector('#picker-select-all').disabled")
   await click('#picker-select-all');const before=getRows().length;await click('#task .dialog-actions md-filled-button')
   await wait("document.querySelector('#task .error')?.textContent.includes('1000 references')")
   check('Combined destination limit rejects 501 sources times two before writes',getRows().length===before)
   await click('#task .dialog-actions md-text-button');await ready()
  }
  await call('/buckets/'+bucket.id,'DELETE');setSources('baseline')
  await send('Page.navigate',{url:base});await wait("document.querySelector('#main h1')?.textContent==='Library'&&document.querySelector('#objects').getAttribute('aria-busy')==='false'")
 }
}
