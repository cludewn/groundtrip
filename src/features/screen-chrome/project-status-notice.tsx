export function ProjectStatusNotice({ className }: { className: string }) {
  return (
    <div className={className}>
      <p>
        GroundTripは、ハッカソンの成果物として公開しています。AIによる旅行プランの提案や、地図サービスを使った営業時間・移動時間の確認などは、一般公開していません。現時点で正式リリースの予定はありません。
      </p>
      <a
        href="https://df-hack26.gdgs.jp/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex min-h-8 max-w-full items-center text-left text-balance font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
      >
        <span>
          DevFest GDGoC Japan Hackathon 2026<span aria-hidden="true">&nbsp;↗</span>
        </span>
        <span className="sr-only">（新しいタブで開きます）</span>
      </a>
    </div>
  )
}
