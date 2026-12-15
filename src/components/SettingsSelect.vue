<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<script setup>
import {selectLabel as vSelectLabel} from '../select-label.js'
defineProps({id:String, label:String, modelValue:String, options:Array, disabled:Boolean})
defineEmits(['update:modelValue'])
</script>
<template>
 <md-outlined-select v-select-label :id="id" :label="label" :value.prop="modelValue" :displayText.prop="options.find(option => option.value===modelValue)?.label ?? ''"
  menu-positioning="popover" :disabled="disabled" @change="$emit('update:modelValue',$event.target.value)">
  <md-select-option v-for="option in options" :key="option.value" :value.attr="option.value" :selected.attr="option.value===modelValue ? '' : null">
   <span slot="headline">{{option.label}}</span>
  </md-select-option>
 </md-outlined-select>
</template>
