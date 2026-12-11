// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import TermsPage, { metadata } from './page'

afterEach(() => {
  cleanup()
})

describe('利用条件ページ', () => {
  it('メタデータのタイトルが付く', () => {
    expect(String(metadata.title)).toContain('利用規約・プライバシー・Google Mapsについて')
  })

  it('見出し構造：h1が1つ、h2が4つ（この順）', () => {
    render(<TermsPage />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(h2).toEqual([
      '1. このアプリについて',
      '2. Google Maps Platformの利用',
      '3. プライバシー',
      '4. お問い合わせ・変更',
    ])
  })

  it('各セクションに、見出しで名前が付く', () => {
    render(<TermsPage />)
    expect(screen.getAllByRole('region')).toHaveLength(4)
  })

  it('Googleの3つの文書へのリンクがある（新しいタブ・noopener noreferrer）', () => {
    render(<TermsPage />)
    for (const href of [
      'https://maps.google.com/help/terms_maps/',
      'https://policies.google.com/terms',
      'https://policies.google.com/privacy',
    ]) {
      const link = document.querySelector(`a[href="${href}"]`)
      expect(link, href).not.toBeNull()
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer')
      expect(link?.getAttribute('target')).toBe('_blank')
    }
  })

  it('AIへの送信条件・項目・目的・送信先と、位置情報・保存の扱いを説明する', () => {
    render(<TermsPage />)
    const text = document.body.textContent ?? ''
    expect(text).toContain('位置情報を取得しません')
    expect(text).toMatch(
      /Google由来の情報を保存しません。ただし、場所の識別子（Place\s*ID）は除きます。/,
    )
    expect(text).toMatch(
      /AIを使う機能が有効な環境でその機能を利用すると、旅行先・日付・希望条件・固定予定・感想.*旅程や学びの候補を生成するために.*Vertex\s*AI上のGemini）へ送ります/u,
    )
  })

  it('Google Mapsの利用を3つの操作ごとの条件で説明し、送信する情報と目的を示す', () => {
    render(<TermsPage />)
    const maps = screen.getByRole('region', { name: '2. Google Maps Platformの利用' })
    const privacy = screen.getByRole('region', { name: '3. プライバシー' })
    expect(
      within(maps).getByText(
        /旅程の照合、部分修正の候補作成、保存済み候補を適用する前の確認では、該当する機能が有効で地図情報が必要な場合に、Google Maps Platform（Places API、Routes API）/u,
      ),
    ).toBeTruthy()
    const disclosure = within(privacy).getByText(
      /「Google Maps Platformの利用」に記載した操作で.*施設情報・営業時間・移動時間を確認するために、Google Maps Platformへ情報を送ります/u,
    )
    expect(disclosure.textContent).toContain('旅程や候補の地点名・地域名などを検索語として送り')
    expect(disclosure.textContent).toMatch(
      /出発地・到着地の識別子（Place\s*ID）と移動手段を送ります/u,
    )
  })

  it('本人操作による旅程と承認済みの学びの保存を説明する', () => {
    render(<TermsPage />)
    const text = document.body.textContent ?? ''
    expect(text).toContain('本人が保存を操作した旅程')
    expect(text).toContain('承認した学び')
    expect(text).toContain(
      '提出用デモの共有アカウントでは、保存データを他のデモ利用者と共有します。',
    )
    expect(text).not.toContain('入力内容を、利用者のアカウントに保存しません')
  })

  it('断定的な保証表現や、未確定の運用（保存期間・連絡先の個別情報）を書かない', () => {
    render(<TermsPage />)
    const text = document.body.textContent ?? ''
    expect(text).not.toMatch(/保証します|保証いたします|必ず|絶対|完全に|100%/)
    expect(text).not.toMatch(/保存期間|@[a-z0-9.-]+\.[a-z]{2,}|法的責任/)
  })
})
