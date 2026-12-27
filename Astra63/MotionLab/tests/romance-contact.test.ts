import { test } from 'node:test'
import { checkContacts } from './romance-contact'

test('published romance contacts and handovers survive seeks and the 60 fps bake at 120 Hz',()=>{
  checkContacts('published')
})
