import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEYS } from '../lib/storage'
import { LanguageProvider, useLanguage } from './LanguageContext'

describe('LanguageProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.lang = 'it'
  })

  it('uses Italian by default and allows users to change languages', () => {
    const { result } = renderHook(() => useLanguage(), {
      wrapper: LanguageProvider,
    })

    expect(result.current.language).toBe('it')
    expect(document.documentElement.lang).toBe('it')

    act(() => result.current.setLanguage('fr'))

    expect(result.current.language).toBe('fr')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.language))).toBe('fr')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('keeps a previously saved language preference', () => {
    localStorage.setItem(STORAGE_KEYS.language, JSON.stringify('en'))

    const { result } = renderHook(() => useLanguage(), {
      wrapper: LanguageProvider,
    })

    expect(result.current.language).toBe('en')
  })
})
