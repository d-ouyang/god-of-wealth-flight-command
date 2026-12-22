import { describe, expect, it } from 'vitest'
import { downloadName } from './exportRadar'
import { defaultPriorityFor } from '../store/flightStore'
import { getMessages } from '../i18n/messages'

describe('export filenames', () => {
  it('uses Chinese certificate and film names with the default recipient', () => {
    const copy = getMessages('zh').exportContent
    const recipient = defaultPriorityFor('zh').recipient
    expect(downloadName(copy.certificateFile, recipient, 'png')).toBe('除夕官方证书-欧阳.png')
    expect(downloadName(copy.filmFile, recipient, 'webm')).toBe('财神巡航-欧阳.webm')
  })

  it('uses English certificate and film names with the default recipient', () => {
    const copy = getMessages('en').exportContent
    const recipient = defaultPriorityFor('en').recipient
    expect(downloadName(copy.certificateFile, recipient, 'png')).toBe(
      'New-Years-Eve-Certificate-Ouyang.png',
    )
    expect(downloadName(copy.filmFile, recipient, 'webm')).toBe('God-of-Wealth-Cruise-Ouyang.webm')
  })
})
