<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<script setup>
import {ref, watch} from 'vue'
import {api} from '../api.js'
import Icon from './MaterialIcon.vue'
import SettingsSelect from './SettingsSelect.vue'

const props = defineProps({
 settings: Object, buckets: Array, loading: Boolean, error: String, translate: Function,
})
const emit = defineEmits(['saved', 'saving', 'retry'])
const preferences = ref(null), policy = ref(null), feedback = ref({}), saving = ref(false)
const t = (label) => props.translate(label)

watch(() => props.settings, (value, previous) => {
 if (!value) return
 if (!preferences.value) preferences.value = {...value.preferences}
 else for (const key of Object.keys(value.preferences)) {
  if (preferences.value[key] === previous?.preferences?.[key]) preferences.value[key] = value.preferences[key]
 }
 if (!props.buckets.some(bucket => bucket.id === preferences.value.starting_bucket)) {
  preferences.value.starting_bucket = ''
 }
 if (value.token_policy !== previous?.token_policy) policy.value = value.token_policy ? {...value.token_policy} : null
}, {immediate:true})

async function save(group) {
 if (saving.value) return
 const admin = group === 'policy'
 const path = admin ? '/settings/token-policy' : '/settings'
 const {language, starting_bucket, page_size, default_sort, show_thumbnails} = preferences.value
 const body = admin ? {policy:policy.value} : {
  preferences:group === 'preferences' ? {language, starting_bucket} : {page_size, default_sort, show_thumbnails},
 }
 feedback.value[group] = null
 saving.value = true
 emit('saving', true)
 try {
  const saved = await api(path, 'PUT', body)
  emit('saved', saved)
  feedback.value[group] = {text:'Settings saved.'}
 } catch (error) {
  feedback.value[group] = {text:error.message, error:true}
 } finally {
  saving.value = false
  emit('saving', false)
 }
}
const languageOptions = [{value:'en', label:'English'}, {value:'th', label:'ไทย'}]
const sizes = [25, 50, 100].map(size => ({value:String(size), label:String(size)}))
</script>

<template>
 <section id="settings" class="settings-page" :aria-busy="loading || saving">
  <p v-if="loading" role="status">{{t('Loading settings…')}}</p>
  <div v-else-if="error" class="error" role="alert">
   {{t(error)}} <md-text-button @click="emit('retry')">{{t('Retry')}}</md-text-button>
  </div>
  <template v-else-if="preferences">
   <section class="settings-group" aria-labelledby="settings-preferences">
    <header><h2 id="settings-preferences">{{t('Preferences')}}</h2></header>
    <form class="settings-fields" @submit.prevent="save('preferences')">
     <SettingsSelect id="settings-language" v-model="preferences.language" :label="t('Interface language')" :options="languageOptions" :disabled="saving" />
     <SettingsSelect id="settings-starting-bucket" v-model="preferences.starting_bucket" :label="t('Starting bucket')" :options="[{value:'', label:t('Default bucket')}, ...buckets.map(b => ({value:b.id, label:b.name}))]" :disabled="saving" />
     <div class="settings-actions">
      <md-filled-button type="submit" :disabled="saving">{{t('Save preferences')}}</md-filled-button>
      <p v-if="feedback.preferences" :role="feedback.preferences.error?'alert':'status'">{{t(feedback.preferences.text)}}</p>
     </div>
    </form>
   </section>
   <details class="settings-group">
    <summary><h2>{{t('Object display')}}</h2><span>{{settings.preferences.page_size}} {{t('objects per load')}}</span><Icon name="expand_more" /></summary>
    <form class="settings-fields" @submit.prevent="save('display')">
     <SettingsSelect id="settings-page-size" :model-value="String(preferences.page_size)" @update:model-value="preferences.page_size=Number($event)" :label="t('Objects per load')" :options="sizes" :disabled="saving" />
     <SettingsSelect id="settings-sort" v-model="preferences.default_sort" :label="t('Default sort')" :options="[{value:'name',label:t('Name')},{value:'type',label:t('Type')}]" :disabled="saving" />
     <div class="settings-switch">
      <span id="settings-thumbnails-label">{{t('Show list thumbnails')}}</span>
      <md-switch id="settings-thumbnails" :aria-label="t('Show list thumbnails')" :selected.prop="preferences.show_thumbnails" :disabled="saving" @change="preferences.show_thumbnails=$event.target.selected" />
     </div>
     <div class="settings-actions">
      <md-filled-button type="submit" :disabled="saving">{{t('Save display settings')}}</md-filled-button>
      <p v-if="feedback.display" :role="feedback.display.error?'alert':'status'">{{t(feedback.display.text)}}</p>
     </div>
    </form>
   </details>
   <details v-if="policy" class="settings-group">
    <summary><h2>{{t('API token policy')}}</h2><span>{{settings.token_policy.secret_length}} {{t('characters')}}</span><Icon name="expand_more" /></summary>
    <form class="settings-fields" @submit.prevent="save('policy')">
     <label>{{t('Token secret length')}}<input v-model.number="policy.secret_length" id="settings-secret-length" type="number" min="16" max="64" required :disabled="saving"></label>
     <label>{{t('Maximum API token lifetime (seconds)')}}<input v-model.number="policy.max_lifetime_seconds" id="settings-token-max" type="number" min="60" max="31536000" required :disabled="saving"></label>
     <label>{{t('Suggested expiry (seconds)')}}<input v-model.number="policy.suggested_lifetime_seconds" id="settings-token-suggested" type="number" min="60" :max="policy.max_lifetime_seconds" required :disabled="saving"></label>
     <div class="settings-actions">
      <md-filled-button type="submit" :disabled="saving">{{t('Save token policy')}}</md-filled-button>
      <p v-if="feedback.policy" :role="feedback.policy.error?'alert':'status'">{{t(feedback.policy.text)}}</p>
     </div>
    </form>
   </details>
  </template>
 </section>
</template>
