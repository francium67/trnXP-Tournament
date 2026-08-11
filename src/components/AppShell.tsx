import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AppShellProps {
  children: ReactNode
  compactHeader?: boolean
}

export function AppShell({ children, compactHeader = false }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className={`site-header ${compactHeader ? 'site-header--compact' : ''}`}>
        <Link className="brand" to="/" aria-label="返回二选一 XP 测试首页">
          <span className="brand__mark" aria-hidden="true">2×1</span>
          <span>XP 淘汰赛</span>
        </Link>
        <span className="header-note">必须选一个</span>
      </header>
      <main>{children}</main>
      {!compactHeader && (
        <footer className="site-footer">
          <span>只记录在你的浏览器里</span>
          <span aria-hidden="true">·</span>
          <span>没有标准答案</span>
        </footer>
      )}
    </div>
  )
}
