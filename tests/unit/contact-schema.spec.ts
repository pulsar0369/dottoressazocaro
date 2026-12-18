import { expect, test } from '@playwright/test'
import { contactSchema } from '../../src/lib/validation/contact'

const valid = {
  name: 'Mario Rossi',
  email: 'mario@example.test',
  phone: '',
  topic: '',
  message: 'Vorrei informazioni su una prima visita.',
  privacy: 'on',
}

test.describe('contactSchema', () => {
  test('accepts a minimal valid enquiry', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true)
  })

  test('requires privacy acknowledgement', () => {
    const r = contactSchema.safeParse({ ...valid, privacy: '' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0].path).toEqual(['privacy'])
  })

  test('rejects invalid email, short message and bad phone', () => {
    const r = contactSchema.safeParse({ ...valid, email: 'nope', message: 'ciao', phone: 'abc' })
    expect(r.success).toBe(false)
    const paths = r.error!.issues.map((i) => i.path[0]).sort()
    expect(paths).toEqual(['email', 'message', 'phone'])
  })

  test('accepts Italian phone formats', () => {
    for (const phone of ['+39 333 123 4567', '011 123456', '(011) 12-34-56']) {
      expect(contactSchema.safeParse({ ...valid, phone }).success, phone).toBe(true)
    }
  })

  test('limits message length', () => {
    expect(contactSchema.safeParse({ ...valid, message: 'a'.repeat(3001) }).success).toBe(false)
  })
})
